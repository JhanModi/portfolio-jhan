// Tiny pixel-art toolkit. Scenes are drawn at low resolution onto a canvas,
// then scaled up with image-rendering: pixelated, so every "pixel" here is
// one chunky art pixel on screen.

export type RNG = () => number;

export function mulberry32(seed: number): RNG {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic hash in [0,1) for two integers, for stable per-pixel noise. */
export function hash2(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

export function bayer(x: number, y: number): number {
  return BAYER4[((y % 4) + 4) % 4][((x % 4) + 4) % 4];
}

export const pick = <T,>(rng: RNG, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
export const range = (rng: RNG, a: number, b: number) => a + rng() * (b - a);
export const irange = (rng: RNG, a: number, b: number) => Math.floor(range(rng, a, b + 1));

/** Painter: integer-snapped fills with a cached fillStyle. */
export class Painter {
  private current = "";
  constructor(
    public ctx: CanvasRenderingContext2D,
    public w: number,
    public h: number,
  ) {}

  reset() {
    this.current = "";
  }

  private fill(color: string) {
    if (color !== this.current) {
      this.ctx.fillStyle = color;
      this.current = color;
    }
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const ww = Math.round(w);
    const hh = Math.round(h);
    if (ww <= 0 || hh <= 0) return;
    this.fill(color);
    this.ctx.fillRect(x0, y0, ww, hh);
  }

  px(x: number, y: number, color: string) {
    this.rect(x, y, 1, 1, color);
  }

  hline(x0: number, x1: number, y: number, color: string) {
    this.rect(Math.min(x0, x1), y, Math.abs(x1 - x0) + 1, 1, color);
  }

  vline(x: number, y0: number, y1: number, color: string) {
    this.rect(x, Math.min(y0, y1), 1, Math.abs(y1 - y0) + 1, color);
  }

  /** Filled pixel circle. */
  disc(cx: number, cy: number, r: number, color: string) {
    const rr = r * r + r * 0.6;
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt(Math.max(0, rr - dy * dy)));
      this.rect(cx - dx, cy + dy, dx * 2 + 1, 1, color);
    }
  }

  /** Checkerboard fill: every other pixel gets `color`. */
  checker(x: number, y: number, w: number, h: number, color: string, parity = 0) {
    for (let yy = 0; yy < h; yy++) {
      for (let xx = 0; xx < w; xx++) {
        if ((xx + yy + x + y + parity) % 2 === 0) this.px(x + xx, y + yy, color);
      }
    }
  }

  /**
   * Vertical gradient between palette colours: solid bands with a short
   * ordered-dither transition between neighbours, like hand-made pixel skies.
   */
  bands(x: number, y: number, w: number, h: number, palette: string[], transition = 3) {
    const n = palette.length;
    if (n === 1) return this.rect(x, y, w, h, palette[0]);
    const bandH = h / (n - 1);
    for (let row = 0; row < h; row++) {
      const f = (row / Math.max(1, h - 1)) * (n - 1);
      const i = Math.min(n - 2, Math.floor(f));
      const local = (f - i) * bandH; // rows into this band
      const start = bandH - transition;
      const t = local <= start ? 0 : Math.min(1, (local - start) / transition);
      const yy = y + row;
      if (t === 0) {
        this.rect(x, yy, w, 1, palette[i]);
        continue;
      }
      if (t >= 1) {
        this.rect(x, yy, w, 1, palette[i + 1]);
        continue;
      }
      this.rect(x, yy, w, 1, palette[i]);
      for (let xx = 0; xx < w; xx++) {
        if (t > bayer(x + xx, yy)) this.px(x + xx, yy, palette[i + 1]);
      }
    }
  }

  /** Draw a sprite from a string map. '.' or ' ' is transparent. */
  sprite(x: number, y: number, rows: readonly string[], palette: Record<string, string>, flip = false) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      const len = row.length;
      let runStart = -1;
      let runColor = "";
      for (let c = 0; c <= len; c++) {
        const ch = c < len ? row[flip ? len - 1 - c : c] : ".";
        const color = ch === "." || ch === " " ? "" : palette[ch] ?? "";
        if (color !== runColor) {
          if (runColor) this.rect(x + runStart, y + r, c - runStart, 1, runColor);
          runColor = color;
          runStart = c;
        }
      }
    }
  }
}

export type Layer<S> = {
  /** Dynamic layers are redrawn every frame; static ones are cached. */
  dynamic?: boolean;
  draw: (p: Painter, s: S, t: number) => void;
};

export type Scene<S> = {
  setup: (w: number, h: number) => S;
  layers: Layer<S>[];
  /** Frames per second for the animation loop (pixel art reads best slow). */
  fps?: number;
};

/** Shade a hex colour towards black (amt<0) or white (amt>0). */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (amt < 0) {
    r = Math.round(r * (1 + amt));
    g = Math.round(g * (1 + amt));
    b = Math.round(b * (1 + amt));
  } else {
    r = Math.round(r + (255 - r) * amt);
    g = Math.round(g + (255 - g) * amt);
    b = Math.round(b + (255 - b) * amt);
  }
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

/** Mix two hex colours. */
export function mix(a: string, b: string, t: number): string {
  const na = parseInt(a.slice(1), 16);
  const nb = parseInt(b.slice(1), 16);
  const r = Math.round(((na >> 16) & 255) * (1 - t) + ((nb >> 16) & 255) * t);
  const g = Math.round(((na >> 8) & 255) * (1 - t) + ((nb >> 8) & 255) * t);
  const bl = Math.round((na & 255) * (1 - t) + (nb & 255) * t);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}
