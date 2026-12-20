import { Painter, Scene, mulberry32, irange, range, pick, hash2, shade } from "./engine";

// Surat at golden hour: kites over the Tapi, a long bridge, the far city in
// haze, apartment blocks with water tanks on the roofs, palms, and an
// autorickshaw on the road.

const SKY = ["#a8cfe0", "#cde0dc", "#efdfb8", "#f4c98e", "#f1aa70"];
const RIVER = ["#f0cf9c", "#c9bb9b", "#9faf9f", "#86a09a", "#7a948f"];
const HAZE = ["#e9b99d", "#e2ad92", "#ebc4a6", "#dca68c"];
const WALLS = ["#efe3c8", "#e8b9a5", "#ddb06a", "#bcd6bf", "#f2ede2", "#b9d3df", "#e9c7a0", "#d7a3a8"];
const CLOTHES = ["#d9453b", "#f2c230", "#3f7cac", "#e07fb0", "#5f9a4a", "#f3f0e8"];
const KITES: [string, string][] = [
  ["#e0457b", "#f6c2d4"],
  ["#f08a24", "#f8d24a"],
  ["#7a4fc9", "#f3efe6"],
  ["#2f9e64", "#f2d04a"],
  ["#d93a33", "#f6efe2"],
  ["#2f6fb8", "#f2c230"],
];

const RICKSHAW = [
  "...YYYYYYYY.",
  "..Y.......Yg",
  ".Yw.......Gg",
  "YGGGGGGGGGGg",
  "GGGGGGGGGGGG",
  ".kK.....kK..",
];
const RICKSHAW_PAL = { Y: "#f2c230", G: "#2f8f4e", g: "#237a40", w: "#bfe3f0", k: "#1f1f24", K: "#5a5a60" };

const KITE = ["...a...", "..aab..", ".aaabb.", "aaaabbb", ".aaabb.", "..aab..", "...a...", "..ccc..", "...c..."];

type Block = {
  x: number;
  w: number;
  top: number;
  color: string;
  floors: number;
  tanks: number[];
  dish: number;
  lines: { y: number; x0: number; x1: number }[];
  sign: string;
};
type Kite = { x: number; y: number; ph: number; c: [string, string]; ax: number; ay: number };
type Palm = { x: number; base: number; h: number; lean: number };

type S = {
  w: number;
  h: number;
  riverTop: number;
  riverBottom: number;
  groundY: number;
  roadY: number;
  far: { x: number; w: number; top: number; color: string; tank: boolean }[];
  crane: { x: number; top: number } | null;
  blocks: Block[];
  kites: Kite[];
  birds: { x: number; y: number; ph: number }[];
  palms: Palm[];
  glints: { x: number; y: number; len: number; ph: number }[];
  sun: { x: number; y: number; r: number };
  stall: number;
  ricks: { x0: number; speed: number }[];
};

function line(p: Painter, x0: number, y0: number, x1: number, y1: number, color: string, dotted = false) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let i = 0;
  for (;;) {
    if (!dotted || i % 2 === 0) p.px(x0, y0, color);
    i++;
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

export function suratScene(): Scene<S> {
  return {
    fps: 10,
    setup(w, h) {
      const rng = mulberry32(395007);
      const riverTop = Math.round(h * 0.58);
      const riverBottom = Math.round(h * 0.72);
      const groundY = riverBottom + 4;
      const roadY = h - Math.max(12, Math.round(h * 0.13));
      const blocksStart = Math.round(w * (w < 200 ? 0.42 : 0.56));

      const far: S["far"] = [];
      let x = -4;
      while (x < w + 4) {
        const fw = irange(rng, 5, 12);
        const tall = rng() < 0.18;
        const fh = Math.round(tall ? range(rng, h * 0.12, h * 0.22) : range(rng, h * 0.04, h * 0.11));
        far.push({ x, w: fw, top: riverTop - fh, color: pick(rng, HAZE), tank: rng() < 0.5 });
        x += fw + irange(rng, -2, 2);
      }
      const crane = w > 160 ? { x: Math.round(w * 0.34), top: riverTop - Math.round(h * 0.17) } : null;

      const blocks: Block[] = [];
      let bx = blocksStart;
      while (bx < w + 6) {
        const bw = irange(rng, 16, 28);
        const floors = irange(rng, 5, 9);
        const top = roadY - 4 - floors * 5 - 2;
        const tanks: number[] = [];
        for (let k = 0; k < irange(rng, 1, 3); k++) tanks.push(irange(rng, 2, bw - 5));
        const lines: Block["lines"] = [];
        for (let f = 0; f < floors; f++) {
          if (rng() < 0.3) {
            const x0 = bx + irange(rng, 2, Math.floor(bw / 2));
            lines.push({ y: top + 2 + f * 5 + 4, x0, x1: Math.min(bx + bw - 2, x0 + irange(rng, 5, 9)) });
          }
        }
        blocks.push({
          x: bx,
          w: bw,
          top,
          color: pick(rng, WALLS),
          floors,
          tanks,
          dish: rng() < 0.5 ? irange(rng, 2, bw - 3) : -1,
          lines,
          sign: pick(rng, ["#d9453b", "#2f6fb8", "#f2c230", "#2f8f4e"]),
        });
        bx += bw + irange(rng, 0, 2);
      }

      const kites: Kite[] = [];
      const nK = Math.max(3, Math.round(w / 55));
      for (let i = 0; i < nK; i++) {
        const kx = Math.round(range(rng, w * 0.36, w * 0.97));
        const ky = Math.round(range(rng, h * 0.07, h * 0.42));
        // tie the string to a roof below and near the kite, never sideways
        const below = blocks.filter((b) => b.top - ky > 18 && Math.abs(b.x + b.w / 2 - kx) < 60);
        const anchor = below.length ? pick(rng, below) : null;
        kites.push({
          x: kx,
          y: ky,
          ph: rng() * 6.28,
          c: pick(rng, KITES),
          ax: anchor ? anchor.x + irange(rng, 2, anchor.w - 3) : kx + irange(rng, 10, 24),
          ay: anchor ? anchor.top - 2 : roadY,
        });
      }

      const birds: S["birds"] = [];
      for (let i = 0; i < Math.max(2, Math.round(w / 90)); i++) {
        birds.push({ x: rng() * w, y: Math.round(range(rng, h * 0.1, h * 0.3)), ph: rng() * 6.28 });
      }

      const palms: Palm[] = [];
      let px = irange(rng, 4, 12);
      while (px < blocksStart - 6) {
        palms.push({ x: px, base: roadY - 1, h: irange(rng, Math.round(h * 0.16), Math.round(h * 0.24)), lean: rng() < 0.5 ? -1 : 1 });
        px += irange(rng, 22, 40);
      }

      const sun = { x: Math.round(w * (w < 200 ? 0.3 : 0.46)), y: riverTop - Math.round(h * 0.12), r: Math.max(5, Math.round(h * 0.06)) };
      const glints: S["glints"] = [];
      for (let i = 0; i < Math.round(w * 0.25); i++) {
        // concentrate glitter under the sun
        const near = rng() < 0.6;
        const gx = near ? Math.round(sun.x + (rng() - 0.5) * sun.r * 5) : Math.floor(rng() * w);
        glints.push({ x: gx, y: Math.floor(range(rng, riverTop + 4, riverBottom - 1)), len: irange(rng, 1, 4), ph: rng() * 6.28 });
      }

      return {
        w,
        h,
        riverTop,
        riverBottom,
        groundY,
        roadY,
        far,
        crane,
        blocks,
        kites,
        birds,
        palms,
        glints,
        sun,
        stall: Math.max(6, Math.round(blocksStart * 0.55)),
        ricks: [{ x0: rng() * w, speed: 7 }],
      };
    },

    layers: [
      // Sky and sun
      {
        draw(p, s) {
          p.bands(0, 0, s.w, s.riverTop + 1, SKY, 3);
          const { x, y, r } = s.sun;
          for (let dy = -(r + 5); dy <= r + 5; dy++) {
            for (let dx = -(r + 5); dx <= r + 5; dx++) {
              const d2 = dx * dx + dy * dy;
              if (d2 <= (r + 5) * (r + 5) && d2 > (r + 1) * (r + 1) && (dx + dy) % 2 === 0) p.px(x + dx, y + dy, "#f8d39a");
            }
          }
          p.disc(x, y, r, "#ffc65e");
          p.disc(x, y, r - 1, "#ffdc8a");
          p.disc(x - 1, y - 1, Math.max(1, r - 3), "#fff0c4");
        },
      },
      // Birds
      {
        dynamic: true,
        draw(p, s, t) {
          for (const b of s.birds) {
            const bx = Math.round((((b.x + t * 3) % (s.w + 20)) + s.w + 20) % (s.w + 20)) - 10;
            if (bx < s.w * 0.5) continue; // keep the sky behind the heading clear
            const up = Math.sin(t * 6 + b.ph) > 0;
            const c = "#6a5450";
            p.px(bx, b.y, c);
            p.px(bx - 1, b.y + (up ? -1 : 0), c);
            p.px(bx + 1, b.y + (up ? -1 : 0), c);
            if (!up) {
              p.px(bx - 2, b.y + 1, c);
              p.px(bx + 2, b.y + 1, c);
            }
          }
        },
      },
      // Far city, river, bridge, ground, blocks, palms, road
      {
        draw(p, s) {
          const { w, h, riverTop, riverBottom, groundY, roadY } = s;

          for (const f of s.far) {
            p.rect(f.x, f.top, f.w, riverTop - f.top, f.color);
            p.vline(f.x + f.w - 1, f.top, riverTop, shade(f.color, -0.06));
            if (f.tank) p.rect(f.x + 1, f.top - 2, 2, 2, shade(f.color, -0.14));
            for (let yy = f.top + 2; yy < riverTop - 1; yy += 3)
              for (let xx = f.x + 1; xx < f.x + f.w - 1; xx += 2) if (hash2(xx, yy, 2) < 0.4) p.px(xx, yy, shade(f.color, 0.08));
          }
          if (s.crane) {
            const c = "#c98b6c";
            p.vline(s.crane.x, s.crane.top, riverTop, c);
            p.vline(s.crane.x + 1, s.crane.top + 2, riverTop, c);
            p.hline(s.crane.x - 6, s.crane.x + 16, s.crane.top + 1, c);
            line(p, s.crane.x, s.crane.top - 2, s.crane.x + 14, s.crane.top + 1, c);
            line(p, s.crane.x, s.crane.top - 2, s.crane.x - 5, s.crane.top + 1, c);
            p.vline(s.crane.x + 11, s.crane.top + 2, s.crane.top + 7, "#b47a5e");
          }

          // River
          p.bands(0, riverTop, w, riverBottom - riverTop, RIVER, 2);

          // Bridge
          const deck = riverTop + 2;
          const pierStep = 16;
          for (let x = -(deck % pierStep); x < w + pierStep; x += pierStep) {
            p.rect(x, deck + 2, 2, riverBottom - deck - 3, "#b5a58c");
            p.px(x + 1, deck + 3, "#a39276");
            // arch
            for (let k = 2; k < pierStep - 1; k++) {
              const ax = x + k;
              const t = (k - 1) / (pierStep - 2);
              const ay = deck + 2 + Math.round(Math.sin(t * Math.PI) * -2 + 3);
              p.px(ax, ay, "#c2b298");
            }
            // reflection of pier
            for (let k = riverBottom - 1; k < riverBottom + 0; k++) p.px(x, k, "#8b9a90");
          }
          p.rect(0, deck, w, 2, "#dccfb7");
          p.rect(0, deck + 2, w, 1, "#a8987f");
          for (let x = 0; x < w; x += 2) p.px(x, deck - 1, "#cbbda4");

          // Near bank
          p.rect(0, riverBottom, w, 1, "#a89276");
          p.rect(0, riverBottom + 1, w, 1, "#c9b79a");
          p.rect(0, riverBottom + 2, w, 2, "#e2d2b0");
          p.rect(0, groundY, w, roadY - groundY, "#d6c29a");
          for (let x = 0; x < w; x++)
            for (let y = groundY; y < roadY; y++) if (hash2(x, y, 4) < 0.08) p.px(x, y, "#c4ad83");

          // Chai stall
          const st = s.stall;
          p.rect(st, roadY - 7, 11, 7, "#8a5a3c");
          p.rect(st + 1, roadY - 5, 9, 3, "#3b2a22");
          for (let k = 0; k < 13; k++) p.px(st - 1 + k, roadY - 9, k % 2 ? "#f3efe6" : "#d9453b");
          for (let k = 0; k < 13; k++) p.px(st - 1 + k, roadY - 8, k % 2 ? "#d9453b" : "#f3efe6");
          p.px(st + 3, roadY - 4, "#c9c3b8");
          p.px(st + 6, roadY - 4, "#e6a23c");

          // Apartment blocks
          for (const b of s.blocks) {
            const bodyH = roadY - b.top;
            p.rect(b.x, b.top, b.w, bodyH, b.color);
            p.vline(b.x + b.w - 1, b.top, roadY, shade(b.color, -0.18));
            p.vline(b.x + b.w - 2, b.top, roadY, shade(b.color, -0.08));
            p.vline(b.x, b.top, roadY, shade(b.color, 0.12));
            p.rect(b.x, b.top, b.w, 1, shade(b.color, 0.15));
            p.rect(b.x, b.top + 1, b.w, 1, shade(b.color, -0.1));
            for (const tx of b.tanks) {
              const blue = hash2(b.x, tx, 1) < 0.3;
              const tc = blue ? "#3d6aa8" : "#2b2f3a";
              p.rect(b.x + tx, b.top - 3, 3, 3, tc);
              p.px(b.x + tx, b.top - 3, shade(tc, 0.3));
            }
            if (b.dish >= 0) {
              p.px(b.x + b.dish, b.top - 2, "#d9d6cf");
              p.px(b.x + b.dish + 1, b.top - 3, "#d9d6cf");
              p.px(b.x + b.dish, b.top - 1, "#8d8a84");
            }
            for (let f = 0; f < b.floors; f++) {
              const wy = b.top + 3 + f * 5;
              for (let wx = b.x + 2; wx < b.x + b.w - 4; wx += 5) {
                p.rect(wx, wy, 3, 2, hash2(wx, wy, 6) < 0.25 ? "#f3d9a0" : "#4a3f3d");
                p.rect(wx - 1, wy + 3, 5, 1, shade(b.color, -0.22));
                if (hash2(wx, wy, 8) < 0.2) p.rect(wx + 3, wy, 1, 2, "#d8d6ce");
              }
            }
            for (const l of b.lines) {
              p.hline(l.x0, l.x1, l.y, "#7b7068");
              for (let xx = l.x0 + 1; xx < l.x1; xx += 2) p.rect(xx, l.y + 1, 1, 2, CLOTHES[(xx + l.y) % CLOTHES.length]);
            }
            // ground floor: shutters and a sign band
            p.rect(b.x + 1, roadY - 5, b.w - 2, 1, b.sign);
            for (let yy = roadY - 4; yy < roadY; yy++) p.rect(b.x + 2, yy, b.w - 4, 1, yy % 2 ? "#a7a39a" : "#8e8a82");
          }

          // Palms
          for (const pm of s.palms) {
            let tx = pm.x;
            for (let k = 0; k < pm.h; k++) {
              const yy = pm.base - k;
              if (k > 0 && k % 6 === 0) tx += pm.lean;
              p.px(tx, yy, k % 3 ? "#8a6a48" : "#6f5236");
              p.px(tx + 1, yy, "#6f5236");
            }
            const top = pm.base - pm.h;
            const fronds = [
              [-6, 2], [-4, -2], [0, -3], [4, -2], [6, 2], [-5, 4], [5, 4],
            ];
            for (const [fx, fy] of fronds) {
              line(p, tx, top, tx + fx, top + fy, "#4f7a3a");
              line(p, tx + 1, top, tx + fx + 1, top + fy + 1, "#6d9a44");
            }
            p.rect(tx - 1, top, 3, 2, "#5a4630");
          }

          // Road
          p.rect(0, roadY, w, 1, "#c4b9a6");
          p.rect(0, roadY + 1, w, h - roadY - 1, "#6b6664");
          const mid = roadY + 8;
          for (let x = 0; x < w; x += 8) p.rect(x, mid, 4, 1, "#e8dcc0");
        },
      },
      // Kites, strings, river glitter, rickshaw
      {
        dynamic: true,
        draw(p, s, t) {
          for (const g of s.glints) {
            const v = Math.sin(t * 1.5 + g.ph);
            if (v > 0.3) p.hline(g.x, g.x + g.len - 1, g.y, v > 0.75 ? "#fff4d6" : "#f3d9a6");
          }
          for (const k of s.kites) {
            const kx = Math.round(k.x + Math.sin(t * 0.6 + k.ph) * 2);
            const ky = Math.round(k.y + Math.sin(t * 0.9 + k.ph * 1.3) * 1.5);
            line(p, kx + 3, ky + 4, k.ax, k.ay, "#fbf3e2", true);
            p.sprite(kx, ky, KITE, { a: k.c[0], b: k.c[1], c: k.c[0] });
            p.vline(kx + 3, ky + 1, ky + 5, "rgba(60,40,30,0.35)");
          }
          for (const r of s.ricks) {
            const span = s.w + 30;
            const x = Math.round(((r.x0 + t * r.speed) % span) - 15);
            p.sprite(x, s.roadY + 1, RICKSHAW, RICKSHAW_PAL);
          }
        },
      },
    ],
  };
}
