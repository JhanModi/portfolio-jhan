# jhan's portfolio

A pixel-art portfolio for Gen AI / Applied AI Engineer roles. Next.js 16, no image assets: the three scenes (Boston morning, Surat at golden hour, Boston at night) are drawn in code on a small canvas and scaled up with crisp pixels.

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` makes a static production build.

## Where things live

| What | File |
|---|---|
| Every number, project, step and graph node | `src/data/portfolio.ts` |
| Pixel scenes | `src/lib/pixel/boston.ts`, `src/lib/pixel/surat.ts` (engine in `engine.ts`) |
| Project cards and shelf drawings | `src/components/Projects.tsx` |
| Pinned "how i work" steps (a general process, with examples from rag, agent and llm-ops repos) | `src/components/HowIWork.tsx` |
| Knowledge graph (d3-force on canvas) | `src/components/KnowledgeGraph.tsx` |
| Hero, ticker, experience, contact, footer | `src/components/Sections.tsx` |
| Styles and tokens | `src/app/globals.css` |
| Notes (blog posts) | `content/notes/*.md`, read by `src/lib/notes.ts` |
| Note figures (pixel drawings) | `src/components/figures/` |

All numbers are quoted from the READMEs on github.com/JhanModi as of 2026-12-18. When a README changes, update `portfolio.ts`; the cards, ticker, steps and graph all read from it. The graph only lists concepts a repo actually uses.

## Writing a note

Add a markdown file to `content/notes/`. The file name is the address: `content/notes/my-note.md` becomes `/notes/my-note`. It shows up on the notes page and, if it's one of the newest three, on the home page. Files that start with `_` are skipped, so `_draft.md` stays private.

```markdown
---
title: the title, lowercase.
summary: one or two sentences for the card and for search results.
date: 2027-01-15
tags: agents, evals
cover: anatomy
---

a paragraph. **bold**, *italic*, `code` and [links](https://example.com) work.

## a section heading

- a bullet
1. a numbered item

| a | table |
|---|---|
| one | row |

> a pull quote

(a code block between ``` fences)

::figure anatomy

:::aside from my builds
a boxed aside, for evidence from a repo.
:::
```

`cover` and `::figure` take a drawing's name from `src/components/figures/index.ts`: `anatomy`, `questions`, or `matcher` (interactive, so it can't be a cover). Leave `cover` out for a card without a picture. Reading time is worked out from the word count.

## Still to do

- Add `public/resume.pdf` and set `profile.resume` to `"/resume.pdf"` in `portfolio.ts` to show the resume button.
- GitHub bio and profile README still say Forward Deployed Engineer; change them to match the site.
- Most repos have no description or topics; `employee-time-tracker` has no README.
- The site says "filings rag" (the README's own name) for the `financial-rag` repo, and "tempo" for `CHESS-REVIEW`.

## Accessibility and motion

Scenes, the ticker and smooth scrolling stop for `prefers-reduced-motion`. The pinned steps fall back to a stacked list on small screens and with reduced motion. The knowledge graph has a list view (and is a list on phones).
