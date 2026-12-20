import { featured, shelf, repo, type Featured, type FeaturedVisual, type ShelfItem } from "@/data/portfolio";
import { Icon } from "./Icon";

function Terminal({ lines, dots = true }: { lines: { t: string; s: string }[]; dots?: boolean }) {
  return (
    <div className="term">
      {dots ? (
        <div className="term-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      ) : null}
      {lines.map((l, i) => (
        <p key={i} className={`t-${l.t}`}>
          {l.s}
        </p>
      ))}
    </div>
  );
}

function Visual({ v, name }: { v: FeaturedVisual; name: string }) {
  if (v.kind === "cells") {
    const total = v.groups.reduce((n, g) => n + g.cells.length, 0);
    return (
      <>
        <p className="vis-title">{total} held-out questions, one square each</p>
        <div className="cells-groups">
          {v.groups.map((g) => (
            <div className="cells-group" key={g.label}>
              <div className="cells" role="img" aria-label={`${name}: ${g.label}`}>
                {g.cells.map((c, i) => (
                  <span key={i} className={`cell cell--${c}`} />
                ))}
              </div>
              <span className="vis-caption">{g.label}</span>
            </div>
          ))}
        </div>
        <ul className="legend">
          {v.legend.map((l) => (
            <li key={l.cell}>
              <span className={`cell cell--${l.cell}`} />
              {l.label}
            </li>
          ))}
        </ul>
      </>
    );
  }
  if (v.kind === "bars") {
    return (
      <>
        <p className="vis-title">{v.title}</p>
        <div className="bars">
          {v.bars.map((b) => (
            <div className="bar-row" key={b.label}>
              <span>{b.label}</span>
              <div className="bar-track" role="img" aria-label={`${b.label}: ${b.value}${b.ci ? `, 95% interval ${b.ci[0]} to ${b.ci[1]}` : ""}`}>
                <span className={`bar-fill ${b.best ? "bar-fill--best" : ""}`} style={{ width: `${(b.value / v.max) * 100}%` }} />
                {b.ci ? (
                  <span className="bar-ci" style={{ left: `${(b.ci[0] / v.max) * 100}%`, width: `${((b.ci[1] - b.ci[0]) / v.max) * 100}%` }} />
                ) : null}
              </div>
              <span className="bar-val">{b.value.toFixed(2)}</span>
            </div>
          ))}
        </div>
        <p className="vis-caption">whiskers show the 95% interval</p>
      </>
    );
  }
  return <Terminal lines={v.lines} />;
}

function FeaturedCard({ p, wide = false }: { p: Featured; wide?: boolean }) {
  const phrase = !/\d/.test(p.headline);
  return (
    <article className={`fcard frame notch-2 ${wide ? "fcard--wide" : ""}`}>
      <div className="frame-in notch-2">
        <div className="fvis">
          <Visual v={p.visual} name={p.name} />
        </div>
        <div className="fbody">
          <p className={`fnum ${phrase ? "fnum--phrase" : ""}`}>{p.headline}</p>
          <p className="flabel">{p.headlineLabel}</p>
          <h3 className="fname">{p.name}</h3>
          <p className="fline">{p.line}</p>
          <ul className="tags" aria-label="topics">
            {p.tags.map((t) => (
              <li className="tag" key={t}>
                {t}
              </li>
            ))}
          </ul>
          <details className="fine">
            <summary>the fine print</summary>
            <ul>
              {p.finePrint.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </details>
          <div className="flinks">
            <a className="textlink" href={repo(p.repo)} target="_blank" rel="noreferrer">
              read the code <Icon name="upRight" />
            </a>
            {p.id === "cartly" ? (
              <a className="textlink" href={repo("llm-gateway-cost-control")} target="_blank" rel="noreferrer">
                the gateway <Icon name="upRight" />
              </a>
            ) : null}
            {p.live ? (
              <a className="textlink" href={p.live} target="_blank" rel="noreferrer">
                try the live demo <Icon name="upRight" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------------- tiny drawings for the shelf ---------------- */

const PIECES: Record<string, string[]> = {
  k: ["..##..", ".####.", "..##..", ".####.", ".####.", "######"],
  q: ["#.##.#", ".####.", "..##..", ".####.", ".####.", "######"],
  r: ["#.##.#", "######", ".####.", ".####.", ".####.", "######"],
  n: ["..###.", ".####.", "###.#.", "...##.", "..###.", ".#####"],
  p: ["......", "..##..", ".####.", "..##..", ".####.", "######"],
};

function pieceRects(map: string[], ox: number, oy: number) {
  const out: { x: number; y: number; w: number }[] = [];
  map.forEach((row, y) => {
    let s = -1;
    for (let x = 0; x <= row.length; x++) {
      const on = x < row.length && row[x] === "#";
      if (on && s < 0) s = x;
      if (!on && s >= 0) {
        out.push({ x: ox + s, y: oy + y, w: x - s });
        s = -1;
      }
    }
  });
  return out;
}

function Chess() {
  // White: Kg1 Rf1 Nf3 pawns f2 g2 h2, black: Kg8 Qd8 pawns f7 g7 h7. Knight f3 → e5 highlighted.
  const pieces: [string, string, boolean][] = [
    ["k", "g1", true], ["r", "f1", true], ["n", "e5", true], ["p", "f2", true], ["p", "g2", true], ["p", "h2", true],
    ["k", "g8", false], ["q", "d8", false], ["p", "f7", false], ["p", "g7", false], ["p", "h7", false], ["r", "a8", false],
  ];
  const sq = (s: string) => ({ x: s.charCodeAt(0) - 97, y: 8 - Number(s[1]) });
  const from = sq("f3");
  const to = sq("e5");
  return (
    <svg className="mini" viewBox="0 0 76 64" shapeRendering="crispEdges" role="img" aria-label="a chessboard with a knight move highlighted and an evaluation bar">
      <rect x="0" y="0" width="6" height="64" fill="#1c2431" />
      <rect x="0" y="0" width="6" height="26" fill="#1c2431" />
      <rect x="0" y="26" width="6" height="38" fill="#fbf8ef" />
      <g transform="translate(10 0)">
        {Array.from({ length: 64 }, (_, i) => {
          const x = i % 8;
          const y = Math.floor(i / 8);
          const light = (x + y) % 2 === 0;
          const hl = (x === from.x && y === from.y) || (x === to.x && y === to.y);
          return <rect key={i} x={x * 8} y={y * 8} width="8" height="8" fill={hl ? (light ? "#f2c56b" : "#d9a640") : light ? "#ebe3c9" : "#7d9a58"} />;
        })}
        {pieces.map(([t, s, white], i) => {
          const p = sq(s);
          return (
            <g key={i} fill={white ? "#fbf8ef" : "#1c2431"}>
              {pieceRects(PIECES[t], p.x * 8 + 1, p.y * 8 + 1).map((r, j) => (
                <rect key={j} x={r.x} y={r.y} width={r.w} height="1" />
              ))}
              {white ? <rect x={p.x * 8 + 1} y={p.y * 8 + 6} width="6" height="1" fill="#8a8170" /> : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function Hand() {
  const skin = "#e8b58c";
  const shadow = "#c99470";
  const fingers = [
    { x: 12, top: 9 },
    { x: 16, top: 6 },
    { x: 20, top: 8 },
    { x: 24, top: 12 },
  ];
  const pts: [number, number][] = [];
  const bones: [number, number, number, number][] = [];
  const wrist: [number, number] = [20, 34];
  fingers.forEach((f) => {
    const cx = f.x + 1.5;
    const ys = [f.top + 0.5, f.top + (20 - f.top) * 0.35, f.top + (20 - f.top) * 0.68, 20.5];
    ys.forEach((y) => pts.push([cx, y]));
    for (let i = 0; i < 3; i++) bones.push([cx, ys[i], cx, ys[i + 1]]);
    bones.push([cx, 20.5, wrist[0], wrist[1]]);
  });
  const thumb: [number, number][] = [
    [6.5, 17.5],
    [8.5, 20.5],
    [10.5, 23.5],
    [13, 27],
  ];
  thumb.forEach((p) => pts.push(p));
  for (let i = 0; i < 3; i++) bones.push([...thumb[i], ...thumb[i + 1]]);
  bones.push([...thumb[3], ...wrist]);
  return (
    <svg className="mini" viewBox="0 0 40 40" role="img" aria-label="a hand with landmark points and a ring on the ring finger">
      <g shapeRendering="crispEdges">
        <rect x="12" y="20" width="16" height="12" fill={skin} />
        <rect x="14" y="32" width="12" height="8" fill={skin} />
        <rect x="27" y="20" width="1" height="12" fill={shadow} />
        <rect x="25" y="32" width="1" height="8" fill={shadow} />
        {fingers.map((f, i) => (
          <g key={i}>
            <rect x={f.x} y={f.top} width="3" height={20 - f.top} fill={skin} />
            <rect x={f.x + 2} y={f.top + 1} width="1" height={19 - f.top} fill={shadow} />
          </g>
        ))}
        <rect x="9" y="22" width="4" height="4" fill={skin} />
        <rect x="7" y="19" width="3" height="4" fill={skin} />
        <rect x="5" y="16" width="3" height="4" fill={skin} />
        <rect x="19.5" y="13" width="4" height="2" fill="#e3b33b" />
        <rect x="20" y="13" width="1" height="1" fill="#fff3c4" />
        <rect x="21" y="11" width="1" height="1" fill="#fff3c4" />
      </g>
      <g stroke="#3f7cac" strokeWidth="0.45">
        {bones.map((b, i) => (
          <line key={i} x1={b[0]} y1={b[1]} x2={b[2]} y2={b[3]} />
        ))}
      </g>
      <g fill="#b5523b" shapeRendering="crispEdges">
        {[...pts, wrist].map((p, i) => (
          <rect key={i} x={p[0] - 0.6} y={p[1] - 0.6} width="1.2" height="1.2" />
        ))}
      </g>
    </svg>
  );
}

function Phone() {
  return (
    <div className="phone notch" role="img" aria-label="the bolo challan app turning a spoken gujarati order into bill lines, and asking grams or kilos">
      <div className="phone-screen">
        <p className="phone-said" lang="gu">
          “ચણા બે કિલો અઢીસો ઘઉં”
        </p>
        <p className="phone-line">
          <span>besan</span>
          <span>2 kg</span>
        </p>
        <p className="phone-line">
          <span>wheat</span>
          <span>250 g</span>
        </p>
        <p style={{ marginTop: 4 }}>unsure? it asks:</p>
        <div className="phone-ask">
          <span>grams</span>
          <span>kilos</span>
        </div>
      </div>
    </div>
  );
}

function ShelfVisual({ item }: { item: ShelfItem }) {
  switch (item.visual) {
    case "chess":
      return <Chess />;
    case "hand":
      return <Hand />;
    case "phone":
      return <Phone />;
    default:
      return <Terminal lines={item.terminal ?? []} />;
  }
}

function ShelfCard({ item }: { item: ShelfItem }) {
  return (
    <article className="scard-wrap">
      <a className="scard" href={repo(item.repo)} target="_blank" rel="noreferrer">
        <div className="scard-vis frame notch">
          <div className="frame-in notch">
            <ShelfVisual item={item} />
          </div>
        </div>
        <p className={`scard-kind ${item.id === "bolo-challan" ? "scard-kind--flag" : ""}`}>{item.kind}</p>
        <h3 className="scard-name">
          {item.name} <Icon name="upRight" />
        </h3>
        <p className="scard-stack">
          {item.stack}, {item.year}
        </p>
        <p className="scard-line">{item.line}</p>
        {item.note ? <p className="scard-note">{item.note}</p> : null}
      </a>
      {item.live ? (
        <p className="scard-live">
          <a className="textlink" href={item.live} target="_blank" rel="noreferrer">
            try it live <Icon name="upRight" />
          </a>
        </p>
      ) : null}
    </article>
  );
}

export function Projects() {
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="projects-title" className="h2">
            projects. three i&apos;d show first.
          </h2>
          <p className="lede">
            each one says what it measured and what&apos;s still weak. the numbers come straight from the readmes.
          </p>
        </div>
        <div className="featured">
          {featured.map((p, i) => (
            <FeaturedCard key={p.id} p={p} wide={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Shelf() {
  return (
    <section className="section section--alt" aria-labelledby="shelf-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="shelf-title" className="h2">
            the rest of the shelf.
          </h2>
          <p className="lede">three smaller builds, including the one where i decided an llm was the wrong tool.</p>
        </div>
        <div className="shelf">
          {shelf.map((s) => (
            <ShelfCard key={s.id} item={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
