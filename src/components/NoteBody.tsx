import { Fragment } from "react";
import type { Block } from "@/lib/notes";
import { FIGURES } from "./figures";

const TOKEN = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

export function Inline({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        if (i % 2 === 0) return <Fragment key={i}>{p}</Fragment>;
        if (p.startsWith("**")) {
          return (
            <strong key={i}>
              <Inline text={p.slice(2, -2)} />
            </strong>
          );
        }
        if (p.startsWith("`")) return <code key={i}>{p.slice(1, -1)}</code>;
        if (p.startsWith("[")) {
          const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(p);
          if (!m) return <Fragment key={i}>{p}</Fragment>;
          const external = /^https?:\/\//.test(m[2]);
          return (
            <a key={i} className="note-link" href={m[2]} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
              <Inline text={m[1]} />
            </a>
          );
        }
        return (
          <em key={i}>
            <Inline text={p.slice(1, -1)} />
          </em>
        );
      })}
    </>
  );
}

export function NoteBody({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h2":
            return (
              <h2 key={i} id={b.id} className="note-h2">
                <Inline text={b.text} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="note-h3">
                <Inline text={b.text} />
              </h3>
            );
          case "p":
            return (
              <p key={i}>
                <Inline text={b.text} />
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="note-ul">
                {b.items.map((it, j) => (
                  <li key={j}>
                    <Inline text={it} />
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="note-ol">
                {b.items.map((it, j) => (
                  <li key={j}>
                    <span className="note-n" aria-hidden="true">
                      {j + 1}
                    </span>
                    <span>
                      <Inline text={it} />
                    </span>
                  </li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote key={i} className="note-quote notch-2">
                <p>
                  <Inline text={b.text} />
                </p>
              </blockquote>
            );
          case "code":
            return (
              <pre key={i} className="note-code">
                <code>{b.lines.join("\n")}</code>
              </pre>
            );
          case "table": {
            // pixel row labels only when they're all short words
            const plain = b.rows.some((r) => /\d/.test(r[0] ?? "") || (r[0] ?? "").length > 24);
            return (
              <div key={i} className="note-table-wrap">
                <table className={`note-table ${plain ? "note-table--plain" : ""}`}>
                  <thead>
                    <tr>
                      {b.head.map((h, j) => (
                        <th key={j} scope="col">
                          <Inline text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>
                        {r.map((c, k) =>
                          k === 0 ? (
                            <th key={k} scope="row">
                              <Inline text={c} />
                            </th>
                          ) : (
                            <td key={k}>
                              <Inline text={c} />
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          case "figure": {
            const Fig = FIGURES[b.name];
            if (!Fig) return null;
            return (
              <figure key={i} className="note-figure frame notch-2">
                <div className="frame-in notch-2">
                  <Fig />
                </div>
              </figure>
            );
          }
          case "aside":
            return (
              <aside key={i} className="note-aside">
                {b.title ? <p className="note-aside-title">{b.title}</p> : null}
                <NoteBody blocks={b.blocks} />
              </aside>
            );
        }
      })}
    </>
  );
}
