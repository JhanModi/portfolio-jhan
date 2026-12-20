import { Painter, Scene, mulberry32, irange, range, pick, hash2, shade, mix } from "./engine";

// Boston, seen from the Cambridge side of the Charles: towers behind a row of
// Back Bay brownstones, the Esplanade trees, the river, and the near bank.
// The same seed drives day and night, so the contact section shows the very
// same city with the lights on.

type Variant = "day" | "night";

type Palette = {
  sky: string[];
  towerFar: string[];
  towerWin: string;
  hancock: string;
  hancockHi: string;
  brick: string[];
  trim: string;
  win: string;
  winHi: string;
  roof: string;
  tree: string[];
  trunk: string;
  grass: string;
  grassDark: string;
  river: string[];
  shimmer: string;
  stone: string;
  stoneDark: string;
  path: string;
  pathDark: string;
  lamp: string;
};

const DAY: Palette = {
  sky: ["#93c1e4", "#aed2ea", "#c8e0ea", "#e6e6d6", "#f4ddb4"],
  towerFar: ["#a9bdcd", "#b5c6d4", "#a0b4c6", "#bac9d5"],
  towerWin: "#c4d2dd",
  hancock: "#c0d6e6",
  hancockHi: "#dfeaf2",
  brick: ["#b5523b", "#a44a36", "#bf6249", "#94432f", "#c4885e", "#a85a40"],
  trim: "#efe2c6",
  win: "#34405a",
  winHi: "#93bad6",
  roof: "#5b3a32",
  tree: ["#e39b3b", "#d27d2c", "#b5523b", "#5f7f3a", "#c99a35", "#e3a94d"],
  trunk: "#5a4030",
  grass: "#6f8f3d",
  grassDark: "#5f7f3a",
  river: ["#86b8db", "#5f9ac6", "#4a86b5", "#3f7cac", "#36709f"],
  shimmer: "#dcefff",
  stone: "#aaa597",
  stoneDark: "#857f72",
  path: "#d9c9a1",
  pathDark: "#c5b48a",
  lamp: "#2f3442",
};

const NIGHT: Palette = {
  sky: ["#0c1226", "#121a35", "#1b2540", "#252f58", "#363c66"],
  towerFar: ["#222b49", "#272f50", "#1e2742", "#2a3456"],
  towerWin: "#f3d27a",
  hancock: "#2a3557",
  hancockHi: "#3b4875",
  brick: ["#4a2c2c", "#3f2627", "#553230", "#372122", "#5a3e34", "#4c2e2a"],
  trim: "#6e5c4f",
  win: "#1c1928",
  winHi: "#2b2a3d",
  roof: "#201720",
  tree: ["#1d2a27", "#22312d", "#1a2521", "#25332a"],
  trunk: "#141a1b",
  grass: "#1b2923",
  grassDark: "#15201b",
  river: ["#2c3866", "#232e58", "#1c264b", "#172041", "#141c39"],
  shimmer: "#f2c46d",
  stone: "#3d4158",
  stoneDark: "#2b2e41",
  path: "#393c52",
  pathDark: "#2f3248",
  lamp: "#0d111e",
};

const LIT = ["#f2c46d", "#f6d58e", "#e8b45a"];
const TOWER_LIT = ["#f3d27a", "#e9c46a", "#cfd8ff", "#f6e3a8"];

type Tower = {
  x: number;
  w: number;
  top: number;
  kind: "slab" | "step" | "pru" | "hancock" | "spire";
  color: string;
};
type Win = { x: number; y: number; state: 0 | 1 | 2 | 3 }; // dark, lit, dim, laptop
type House = {
  x: number;
  w: number;
  top: number;
  color: string;
  bay: number; // bay column width, 0 = none
  chimney: number;
  windows: Win[];
};
type Tree = { x: number; r: number; color: string; cy: number };
type Boat = { x0: number; speed: number; y: number; sail: number; dir: 1 | -1 };
type Cloud = { x: number; y: number; s: number; speed: number };
type Glint = { x: number; y: number; len: number; ph: number; warm: boolean };

type S = {
  w: number;
  h: number;
  base: number;
  riverTop: number;
  riverBottom: number;
  towers: Tower[];
  houses: House[];
  trees: Tree[];
  lamps: number[];
  boats: Boat[];
  clouds: Cloud[];
  stars: { x: number; y: number; ph: number; b: number }[];
  glints: Glint[];
  beacons: { x: number; y: number; ph: number }[];
  fg: { x: number; cy: number; r: number; color: string }[];
};

function shadedDisc(
  p: Painter,
  cx: number,
  cy: number,
  r: number,
  base: string,
  seed: number,
  light = shade(base, 0.16),
  dark = shade(base, -0.22),
) {
  const rr = r * r + r * 0.6;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy > rr) continue;
      const v = (dx * 0.7 - dy * 0.7) / r; // light from upper right
      const n = hash2(cx + dx, cy + dy, seed);
      let c = base;
      if (v > 0.42 || (v > 0.15 && n < 0.25)) c = light;
      else if (v < -0.5 || (v < -0.2 && n < 0.3)) c = dark;
      else if (n < 0.08) c = dark;
      p.px(cx + dx, cy + dy, c);
    }
  }
}

export function bostonScene(variant: Variant): Scene<S> {
  const C = variant === "day" ? DAY : NIGHT;
  const night = variant === "night";

  return {
    fps: 10,
    setup(w, h) {
      const rng = mulberry32(1847);
      // Anchor the city to the bottom so the top ~60% stays open sky for text.
      const bankH = Math.max(6, Math.round(h * 0.06));
      const riverH = Math.max(12, Math.round(h * 0.13));
      const riverBottom = h - bankH;
      const riverTop = riverBottom - riverH;
      const base = riverTop - Math.max(4, Math.round(h * 0.03));
      const cx = Math.round(w * (w < 160 ? 0.64 : 0.68));

      // Far towers. Tallest near the cluster centre, low and sparse on the left
      // so the hero headline sits over open sky.
      const towers: Tower[] = [];
      let x = -6;
      while (x < w + 6) {
        const tw = irange(rng, 4, 11);
        const d = Math.abs(x + tw / 2 - cx) / Math.max(w, 120);
        const maxH = h * Math.max(0.08, 0.33 - d * 0.62);
        const th = Math.round(Math.max(h * 0.05, range(rng, 0.35, 1) * maxH));
        const sparse = x < w * 0.38 && rng() < 0.45;
        if (!sparse) {
          const kindRoll = rng();
          towers.push({
            x,
            w: tw,
            top: base - th,
            kind: kindRoll < 0.18 ? "step" : kindRoll < 0.26 && th > h * 0.16 ? "spire" : "slab",
            color: pick(rng, C.towerFar),
          });
        }
        x += tw + irange(rng, -2, 5);
      }
      towers.sort((a, b) => a.top - b.top); // tallest first, shorter in front
      // Landmarks go in front of everything else in the far layer.
      towers.push({ x: cx - 6, w: 10, top: base - Math.round(h * 0.38), kind: "pru", color: C.towerFar[0] });
      towers.push({ x: cx + 8, w: 8, top: base - Math.round(h * 0.42), kind: "hancock", color: C.hancock });

      // Brownstone row.
      const houses: House[] = [];
      let hx = -irange(rng, 0, 5);
      let laptopPlaced = false;
      while (hx < w + 4) {
        const hw = irange(rng, 8, 13);
        const floors = irange(rng, 3, 5);
        const top = base - (floors * 4 + 3);
        const color = pick(rng, C.brick);
        const bay = hw >= 10 && rng() < 0.55 ? 4 : 0;
        const windows: Win[] = [];
        for (let f = 0; f < floors; f++) {
          const wy = top + 3 + f * 4;
          for (let wx = hx + 2; wx < hx + hw - 2; wx += 3) {
            let state: Win["state"] = 0;
            if (night) {
              const r = rng();
              state = r < 0.42 ? 1 : r < 0.55 ? 2 : 0;
              if (!laptopPlaced && hx > w * 0.52 && f === floors - 2 && r < 0.5) {
                state = 3;
                laptopPlaced = true;
              }
            } else {
              state = rng() < 0.35 ? 2 : 0; // 2 = glare on glass by day
            }
            windows.push({ x: wx, y: wy, state });
          }
        }
        houses.push({ x: hx, w: hw, top, color, bay, chimney: rng() < 0.6 ? irange(rng, 1, hw - 3) : -1, windows });
        hx += hw;
      }

      // Esplanade trees and lamps.
      const trees: Tree[] = [];
      const lamps: number[] = [];
      const rMax = h > 170 ? 6 : h > 130 ? 5 : 4;
      let tx = irange(rng, -2, 3);
      while (tx < w + 4) {
        const r = irange(rng, 3, rMax);
        trees.push({ x: tx, r, color: pick(rng, C.tree), cy: riverTop - r - irange(rng, 1, 3) });
        const step = irange(rng, r + 2, r * 2 + 2);
        if (rng() < 0.35) lamps.push(tx + Math.floor(step / 2));
        tx += step;
      }

      const boats: Boat[] = [];
      const nBoats = night ? 1 : Math.max(1, Math.round(w / 110));
      for (let i = 0; i < nBoats; i++) {
        boats.push({
          x0: rng() * (w + 20),
          speed: range(rng, 0.6, 1.6),
          y: Math.round(range(rng, riverTop + 6, riverBottom - 4)),
          sail: irange(rng, 4, 6),
          dir: rng() < 0.5 ? 1 : -1,
        });
      }

      const clouds: Cloud[] = [];
      if (!night) {
        const n = Math.max(2, Math.round(w / 70));
        for (let i = 0; i < n; i++) {
          clouds.push({
            x: rng() * w,
            y: Math.round(range(rng, h * 0.06, h * 0.3)),
            s: irange(rng, 2, 4),
            speed: range(rng, 0.25, 0.8),
          });
        }
      }

      const stars: S["stars"] = [];
      if (night) {
        const n = Math.round((w * base) / 150);
        for (let i = 0; i < n; i++) {
          stars.push({ x: Math.floor(rng() * w), y: Math.floor(rng() * (base - h * 0.12)), ph: rng() * 6.28, b: rng() });
        }
      }

      const glints: Glint[] = [];
      const nG = Math.round(w * (night ? 0.18 : 0.22));
      for (let i = 0; i < nG; i++) {
        glints.push({
          x: Math.floor(rng() * w),
          y: Math.floor(range(rng, riverTop + 1, riverBottom - 1)),
          len: irange(rng, 1, 4),
          ph: rng() * 6.28,
          warm: night && rng() < 0.35,
        });
      }
      // Lamp reflections at night.
      if (night) {
        for (const lx of lamps) {
          for (let k = 0; k < 4; k++) {
            glints.push({ x: lx - 1, y: riverTop + 2 + k * 3, len: 2, ph: k * 1.3, warm: true });
          }
        }
      }

      const beacons: S["beacons"] = [];
      for (const t of towers) {
        if (t.kind === "pru") beacons.push({ x: t.x + Math.floor(t.w / 2), y: t.top - 7, ph: 0 });
        if (t.kind === "hancock") beacons.push({ x: t.x + 1, y: t.top - 1, ph: 1.1 });
        if (t.kind === "spire") beacons.push({ x: t.x + Math.floor(t.w / 2), y: t.top - 5, ph: 2.3 });
      }

      const fgR = Math.max(6, Math.round(h * 0.1));
      const fg = [
        { x: w + 2, cy: riverBottom - Math.round(fgR * 0.4), r: fgR, color: night ? C.tree[1] : C.tree[0] },
        { x: w - fgR - 4, cy: riverBottom + 2, r: Math.round(fgR * 0.6), color: night ? C.tree[0] : C.tree[3] },
        { x: -3, cy: riverBottom + 3, r: Math.round(fgR * 0.55), color: night ? C.tree[2] : C.tree[1] },
      ];

      return { w, h, base, riverTop, riverBottom, towers, houses, trees, lamps, boats, clouds, stars, glints, beacons, fg };
    },

    layers: [
      // Sky, sun or moon, static stars.
      {
        draw(p, s) {
          p.bands(0, 0, s.w, s.base + 2, C.sky, 3);
          if (!night) {
            const sx = Math.round(s.w * 0.86);
            const sy = Math.round(s.h * 0.2);
            const r = Math.max(4, Math.round(s.h * 0.04));
            for (let dy = -(r + 4); dy <= r + 4; dy++) {
              for (let dx = -(r + 4); dx <= r + 4; dx++) {
                const d2 = dx * dx + dy * dy;
                if (d2 <= (r + 4) * (r + 4) && d2 > (r + 1) * (r + 1) && (dx + dy) % 2 === 0) p.px(sx + dx, sy + dy, "#fbe8bd");
              }
            }
            p.disc(sx, sy, r, "#ffd27a");
            p.disc(sx, sy, r - 1, "#ffe6a6");
            p.disc(sx - 1, sy - 1, Math.max(1, r - 3), "#fff3cf");
          } else {
            const mx = Math.round(s.w * 0.84);
            const my = Math.round(s.h * 0.17);
            const r = Math.max(4, Math.round(s.h * 0.035));
            for (let dy = -(r + 3); dy <= r + 3; dy++) {
              for (let dx = -(r + 3); dx <= r + 3; dx++) {
                const d2 = dx * dx + dy * dy;
                if (d2 <= (r + 3) * (r + 3) && d2 > (r + 1) * (r + 1) && (dx + dy) % 2 === 0) p.px(mx + dx, my + dy, "#2c3561");
              }
            }
            p.disc(mx, my, r, "#e9e1c3");
            p.disc(mx + 1, my - 1, r - 1, "#f6f0da");
            p.px(mx - 1, my + 1, "#d8cfae");
            p.px(mx + 1, my + 2, "#d8cfae");
            p.px(mx - 2, my - 1, "#ddd4b4");
            for (const st of s.stars) if (st.b < 0.6) p.px(st.x, st.y, st.b < 0.2 ? "#c9d0ee" : "#6d78a8");
          }
        },
      },
      // Drifting clouds / twinkling stars.
      {
        dynamic: true,
        draw(p, s, t) {
          if (night) {
            for (const st of s.stars) {
              if (st.b < 0.6) continue;
              const v = Math.sin(t * 1.7 + st.ph);
              if (v > -0.2) p.px(st.x, st.y, v > 0.6 ? "#fdf6d8" : "#a9b2dc");
            }
            return;
          }
          for (const c of s.clouds) {
            const span = s.w + 40;
            const x = ((((c.x + t * c.speed) % span) + span) % span) - 20;
            const y = c.y;
            const k = c.s;
            p.disc(x, y, k, "#fbf8ef");
            p.disc(x + k + 1, y - 1, k + 1, "#fbf8ef");
            p.disc(x + 2 * k + 3, y, k, "#fbf8ef");
            p.rect(x - k, y + 1, 3 * k + 3 + k + 1, k, "#fbf8ef");
            p.rect(x - k + 1, y + k, 3 * k + 3 + k - 1, 1, "#e2e6ea");
          }
        },
      },
      // The city, river and near bank.
      {
        draw(p, s) {
          const { w, h, base, riverTop, riverBottom } = s;

          // Towers
          for (const t of s.towers) {
            const bodyH = base - t.top;
            const col = t.color;
            const edgeL = shade(col, night ? -0.2 : -0.08);
            const edgeR = shade(col, night ? 0.1 : 0.12);
            if (t.kind === "pru") {
              const crownW = t.w - 4;
              p.rect(t.x, t.top + 3, t.w, bodyH - 3, col);
              p.rect(t.x + 2, t.top, crownW, 3, col);
              p.vline(t.x + Math.floor(t.w / 2), t.top - 6, t.top - 1, night ? "#3a4570" : "#8ea3b6");
              p.vline(t.x, t.top + 3, base, edgeL);
              p.vline(t.x + t.w - 1, t.top + 3, base, edgeR);
            } else if (t.kind === "hancock") {
              p.rect(t.x, t.top, t.w, bodyH, col);
              p.vline(t.x + t.w - 2, t.top, base, C.hancockHi);
              p.vline(t.x + Math.floor(t.w / 2) - 1, t.top + 1, base, shade(col, -0.08));
              p.vline(t.x, t.top, base, shade(col, -0.1));
            } else {
              p.rect(t.x, t.top, t.w, bodyH, col);
              if (t.kind === "step" && t.w > 6) {
                p.rect(t.x, t.top, 1, 3, C.sky[C.sky.length - 2]);
                p.rect(t.x + t.w - 1, t.top, 1, 3, C.sky[C.sky.length - 2]);
              }
              if (t.kind === "spire") p.vline(t.x + Math.floor(t.w / 2), t.top - 4, t.top - 1, edgeL);
              p.vline(t.x, t.top, base, edgeL);
              p.vline(t.x + t.w - 1, t.top, base, edgeR);
            }
            // windows
            const startY = t.kind === "pru" ? t.top + 5 : t.top + 2;
            for (let wy = startY; wy < base - 1; wy += 2) {
              for (let wx = t.x + 1; wx < t.x + t.w - 1; wx += 2) {
                const n = hash2(wx, wy, 7);
                if (night) {
                  if (n < 0.2) p.px(wx, wy, TOWER_LIT[Math.floor(n * 20) % TOWER_LIT.length]);
                } else if (n < 0.55) {
                  p.px(wx, wy, t.kind === "hancock" ? C.hancockHi : shade(col, 0.07));
                }
              }
            }
          }

          // Brownstones
          for (const hs of s.houses) {
            const bodyH = base - hs.top;
            p.rect(hs.x, hs.top, hs.w, bodyH, hs.color);
            if (hs.bay) {
              p.rect(hs.x + 1, hs.top + 2, hs.bay, bodyH - 2, shade(hs.color, 0.1));
              p.vline(hs.x + hs.bay + 1, hs.top + 2, base, shade(hs.color, -0.2));
            }
            p.vline(hs.x, hs.top, base, shade(hs.color, -0.28));
            p.rect(hs.x, hs.top, hs.w, 1, C.trim);
            p.rect(hs.x, hs.top + 1, hs.w, 1, shade(hs.color, -0.25));
            if (hs.chimney >= 0) {
              p.rect(hs.x + hs.chimney, hs.top - 3, 2, 3, C.roof);
              p.px(hs.x + hs.chimney, hs.top - 3, shade(C.roof, 0.15));
            }
            for (const wn of hs.windows) {
              let c = C.win;
              if (night) c = wn.state === 1 ? pick(() => hash2(wn.x, wn.y, 3), LIT) : wn.state === 2 ? "#a8824a" : wn.state === 3 ? "#8fd8ff" : C.win;
              p.rect(wn.x, wn.y, 2, 2, c);
              if (!night && wn.state === 2) p.px(wn.x + 1, wn.y, C.winHi);
              if (night && wn.state === 3) {
                p.px(wn.x - 1, wn.y + 2, "#3d6f8f");
                p.px(wn.x + 2, wn.y + 2, "#3d6f8f");
              }
              p.rect(wn.x, wn.y + 2, 2, 1, shade(hs.color, 0.18));
            }
            // door + stoop
            const dx = hs.x + hs.w - 4;
            p.rect(dx, base - 4, 2, 4, night ? "#120f18" : "#3a2a26");
            p.px(dx - 1, base - 1, C.trim);
            p.px(dx + 2, base - 1, C.trim);
          }

          // Grass strip under the trees
          p.rect(0, base, w, riverTop - base, C.grass);
          for (let x = 0; x < w; x++) if (hash2(x, base, 11) < 0.4) p.px(x, base + (x % 2), C.grassDark);

          // River
          p.bands(0, riverTop, w, riverBottom - riverTop, C.river, 2);
          p.hline(0, w, riverTop, shade(C.river[0], night ? 0.1 : 0.12));

          // Reflections of the Esplanade trees
          for (const tr of s.trees) {
            const depth = Math.min(riverBottom - riverTop - 2, tr.r + 3);
            for (let k = 1; k < depth; k++) {
              if (k % 2 === 0) continue;
              const fade = k / depth;
              const half = Math.round(tr.r * (1 - fade * 0.4));
              const wob = Math.round(Math.sin((tr.x + k) * 1.7) * 1);
              const rc = mix(shade(tr.color, -0.3), C.river[1], 0.35 + fade * 0.5);
              p.hline(tr.x - half + wob, tr.x + half + wob, riverTop + k, rc);
            }
          }

          // Trees and lamps
          for (const tr of s.trees) {
            p.vline(tr.x, tr.cy, riverTop - 1, C.trunk);
            shadedDisc(p, tr.x, tr.cy, tr.r, tr.color, tr.x);
          }
          for (const lx of s.lamps) {
            p.vline(lx, riverTop - 7, riverTop - 1, C.lamp);
            p.rect(lx - 1, riverTop - 8, 3, 1, C.lamp);
            if (night) {
              p.px(lx, riverTop - 7, "#ffe6a8");
              p.px(lx - 1, riverTop - 7, "#c9a35e");
              p.px(lx + 1, riverTop - 7, "#c9a35e");
              p.checker(lx - 2, riverTop - 6, 5, 3, "#6b5a3e");
            }
          }

          // Near bank: embankment wall, grass, path
          p.rect(0, riverBottom, w, 1, C.stoneDark);
          p.rect(0, riverBottom + 1, w, 1, C.stone);
          p.rect(0, riverBottom + 2, w, h - riverBottom - 2, C.grass);
          for (let x = 0; x < w; x++) {
            for (let y = riverBottom + 2; y < h; y++) if (hash2(x, y, 5) < 0.12) p.px(x, y, C.grassDark);
          }
          const pathY = h - Math.max(3, Math.round(h * 0.03));
          p.rect(0, pathY, w, h - pathY, C.path);
          for (let x = 0; x < w; x++) if (hash2(x, pathY, 9) < 0.2) p.px(x, pathY + 1 + (x % 2), C.pathDark);

          // Foreground trees framing the right edge
          for (const f of s.fg) {
            p.vline(f.x, f.cy, h, C.trunk);
            p.vline(f.x + 1, f.cy + 2, h, shade(C.trunk, -0.2));
            shadedDisc(p, f.x, f.cy, f.r, f.color, f.x + 99);
          }
          if (night) {
            const lx = Math.round(w * 0.8);
            p.vline(lx, pathY - 14, pathY, C.lamp);
            p.rect(lx - 1, pathY - 15, 3, 2, C.lamp);
            p.px(lx, pathY - 14, "#ffe9b0");
            p.checker(lx - 3, pathY - 13, 7, 6, "#5c5038");
            p.checker(lx - 2, pathY - 1, 5, 2, "#4e4a3e");
          }
        },
      },
      // Water shimmer, boats, aircraft beacons.
      {
        dynamic: true,
        draw(p, s, t) {
          for (const g of s.glints) {
            const v = Math.sin(t * 1.3 + g.ph);
            if (v < 0.25) continue;
            const c = g.warm ? (v > 0.7 ? "#f6d58e" : "#9c7d4c") : night ? "#3e4b82" : v > 0.75 ? C.shimmer : "#b5d6ee";
            p.hline(g.x, g.x + g.len - 1, g.y, c);
          }
          for (const b of s.boats) {
            const span = s.w + 24;
            const x = Math.round(((((b.x0 + t * b.speed * b.dir) % span) + span) % span) - 12);
            const y = b.y;
            const hull = night ? "#4b4a5e" : "#f3eee4";
            p.rect(x - 3, y, 7, 1, hull);
            p.rect(x - 2, y + 1, 5, 1, night ? "#2c2c3c" : "#2f3a55");
            for (let k = 0; k < b.sail; k++) {
              const sw = Math.max(1, Math.round(((k + 1) / b.sail) * 3));
              p.rect(x - (b.dir > 0 ? sw - 1 : 0), y - b.sail + k, sw, 1, night ? "#5a5b70" : "#fbf8ef");
            }
            p.vline(x, y - b.sail - 1, y - 1, night ? "#2a2a38" : "#5a5f6e");
            // reflection
            for (let k = 2; k < Math.min(b.sail, 5); k += 2) p.px(x + (k % 3) - 1, y + k, night ? "#3a4577" : "#c4dcef");
            if (night) p.px(x, y - b.sail - 1, "#f2c46d");
          }
          if (night) {
            for (const bc of s.beacons) {
              if (Math.sin(t * 2.2 + bc.ph) > 0.2) p.px(bc.x, bc.y, "#ff5a4e");
            }
          }
        },
      },
    ],
  };
}
