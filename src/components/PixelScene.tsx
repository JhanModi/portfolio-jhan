"use client";

import { useEffect, useRef } from "react";
import { Painter, Scene } from "@/lib/pixel/engine";
import { bostonScene } from "@/lib/pixel/boston";
import { suratScene } from "@/lib/pixel/surat";

type SceneName = "bostonDay" | "bostonNight" | "surat";

const SCENES: Record<SceneName, () => Scene<unknown>> = {
  bostonDay: () => bostonScene("day") as Scene<unknown>,
  bostonNight: () => bostonScene("night") as Scene<unknown>,
  surat: () => suratScene() as Scene<unknown>,
};

const FALLBACK: Record<SceneName, string> = {
  bostonDay: "#93c1e4",
  bostonNight: "#0c1226",
  surat: "#a8cfe0",
};

type Props = {
  scene: SceneName;
  label: string;
  className?: string;
};

/**
 * Draws a procedural pixel-art scene at low resolution and scales it up with
 * crisp pixels. Static layers are cached; dynamic ones redraw at a slow,
 * stepped frame rate, only while the scene is on screen, and never when the
 * visitor prefers reduced motion.
 */
export function PixelScene({ scene, label, className }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const def = SCENES[scene]();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let state: unknown = null;
    let caches: (HTMLCanvasElement | null)[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let last = 0;
    const painter = new Painter(ctx, 0, 0);
    const start = performance.now() - Math.random() * 20000;

    const build = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const P = rect.width < 640 ? 4 : 5;
      w = Math.ceil(rect.width / P);
      h = Math.ceil(rect.height / P);
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w * P}px`;
      canvas.style.height = `${h * P}px`;
      painter.w = w;
      painter.h = h;
      state = def.setup(w, h);
      caches = def.layers.map((layer) => {
        if (layer.dynamic) return null;
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const cctx = c.getContext("2d");
        if (!cctx) return null;
        layer.draw(new Painter(cctx, w, h), state, 0);
        return c;
      });
      render(performance.now());
    };

    const render = (now: number) => {
      if (!state) return;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);
      painter.reset();
      def.layers.forEach((layer, i) => {
        const cache = caches[i];
        if (cache) {
          ctx.drawImage(cache, 0, 0);
          painter.reset();
        } else if (layer.dynamic) {
          layer.draw(painter, state, reduce.matches ? 0 : t);
        }
      });
    };

    const fps = def.fps ?? 10;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || reduce.matches) return;
      if (now - last < 1000 / fps) return;
      last = now;
      render(now);
    };

    build();
    raf = requestAnimationFrame(loop);

    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(build);
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "100px" },
    );
    io.observe(wrap);

    const onReduce = () => render(performance.now());
    reduce.addEventListener("change", onReduce);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      io.disconnect();
      reduce.removeEventListener("change", onReduce);
    };
  }, [scene]);

  return (
    <div ref={wrapRef} className={`scene ${className ?? ""}`} style={{ background: FALLBACK[scene] }}>
      <canvas ref={canvasRef} className="scene-canvas" role="img" aria-label={label} />
    </div>
  );
}
