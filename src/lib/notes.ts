// Notes live as markdown files in content/notes/<slug>.md and are read at build time.
// Supported: ## and ### headings, paragraphs, - and 1. lists, > quotes, pipe tables,
// ``` code fences, **bold**, *italic*, `code`, [links](url), "::figure name" and ":::aside title … :::".
import fs from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "content", "notes");

export type Block =
  | { t: "h2"; text: string; id: string }
  | { t: "h3"; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "quote"; text: string }
  | { t: "code"; lines: string[] }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "figure"; name: string }
  | { t: "aside"; title: string; blocks: Block[] };

export type NoteMeta = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
  cover?: string;
  minutes: number;
};

export type Note = NoteMeta & { blocks: Block[] };

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "2026-12-20" → "20 dec 2026", without time-zone surprises. */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[*`[\]()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function frontmatter(src: string) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(src);
  if (!m) return { data: {} as Record<string, string>, body: src };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { data, body: src.slice(m[0].length) };
}

const isUl = (t: string) => /^[-*] /.test(t);
const isOl = (t: string) => /^\d+\. /.test(t);
const startsBlock = (t: string) =>
  t.startsWith("```") ||
  t.startsWith("#") || t.startsWith("|") || t.startsWith(">") || t.startsWith("::") || isUl(t) || isOl(t);

function cells(row: string) {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

export function parseBlocks(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: Block[] = [];
  let i = 0;

  const list = (test: (t: string) => boolean, strip: RegExp) => {
    const items: string[] = [];
    while (i < lines.length) {
      const t = lines[i].trim();
      if (test(t)) items.push(t.replace(strip, ""));
      else if (t && !startsBlock(t) && /^\s/.test(lines[i]) && items.length) items[items.length - 1] += " " + t;
      else break;
      i++;
    }
    return items;
  };

  while (i < lines.length) {
    const t = lines[i].trim();
    if (!t) {
      i++;
      continue;
    }
    if (t.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) code.push(lines[i++]);
      i++;
      out.push({ t: "code", lines: code });
      continue;
    }
    if (t.startsWith(":::")) {
      const title = t.slice(3).trim().replace(/^aside\s*/, "");
      const inner: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ":::") inner.push(lines[i++]);
      i++;
      out.push({ t: "aside", title, blocks: parseBlocks(inner.join("\n")) });
      continue;
    }
    if (t.startsWith("::")) {
      out.push({ t: "figure", name: t.slice(2).trim().replace(/^figure\s+/, "") });
      i++;
      continue;
    }
    if (t.startsWith("### ")) {
      out.push({ t: "h3", text: t.slice(4) });
      i++;
      continue;
    }
    if (t.startsWith("## ")) {
      const text = t.slice(3);
      out.push({ t: "h2", text, id: slugify(text) });
      i++;
      continue;
    }
    if (t.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const row = lines[i].trim();
        if (!/^\|?[\s:|-]+\|?$/.test(row)) rows.push(cells(row));
        i++;
      }
      out.push({ t: "table", head: rows[0] ?? [], rows: rows.slice(1) });
      continue;
    }
    if (t.startsWith(">")) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) parts.push(lines[i++].trim().replace(/^>\s?/, ""));
      out.push({ t: "quote", text: parts.join(" ").trim() });
      continue;
    }
    if (isUl(t)) {
      out.push({ t: "ul", items: list(isUl, /^[-*] /) });
      continue;
    }
    if (isOl(t)) {
      out.push({ t: "ol", items: list(isOl, /^\d+\. /) });
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && (para.length === 0 || !startsBlock(lines[i].trim()))) {
      para.push(lines[i++].trim());
    }
    out.push({ t: "p", text: para.join(" ") });
  }
  return out;
}

function read(slug: string): Note {
  const src = fs.readFileSync(path.join(DIR, `${slug}.md`), "utf8");
  const { data, body } = frontmatter(src);
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: data.title ?? slug,
    summary: data.summary ?? "",
    date: data.date ?? "",
    tags: (data.tags ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    cover: data.cover || undefined,
    minutes: Math.max(1, Math.round(words / 220)),
    blocks: parseBlocks(body),
  };
}

export function noteSlugs(): string[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => f.replace(/\.md$/, ""));
}

/** Newest first. */
export function allNotes(): NoteMeta[] {
  return noteSlugs()
    .map((slug): NoteMeta => {
      const { slug: s, title, summary, date, tags, cover, minutes } = read(slug);
      return { slug: s, title, summary, date, tags, cover, minutes };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getNote(slug: string): Note | null {
  if (!noteSlugs().includes(slug)) return null;
  return read(slug);
}
