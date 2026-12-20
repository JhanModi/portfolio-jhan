"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import { concepts, graphProjects, groups, links, type GroupId } from "@/data/portfolio";
import { Icon } from "./Icon";

type GNode = SimulationNodeDatum & {
  id: string;
  label: string;
  group: GroupId;
  hub: boolean;
  size: number;
  projects: string[];
};
type GLink = SimulationLinkDatum<GNode> & { hub: boolean };

const GROUP = Object.fromEntries(groups.map((g) => [g.id, g])) as Record<GroupId, (typeof groups)[number]>;
const PROJECT = Object.fromEntries(graphProjects.map((p) => [p.id, p]));

function shadeHex(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `rgb(${r},${g},${b})`;
}

function UsedIn({ ids }: { ids: string[] }) {
  return (
    <div className="kg-used">
      used in
      <ul>
        {ids.map((id) => {
          const p = PROJECT[id];
          if (!p) return null;
          const external = p.href.startsWith("http");
          return (
            <li key={id}>
              <a href={p.href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
                {p.label} {external ? <Icon name="upRight" /> : null}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function KnowledgeGraph() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [project, setProject] = useState<string | null>(null);
  const [listView, setListView] = useState(false);

  // Live values the canvas loop reads without re-running the effect.
  const live = useRef({ hover: null as string | null, selected: null as string | null, project: null as string | null });
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    live.current.selected = selected;
    live.current.project = project;
    redraw.current();
  }, [selected, project]);

  const { nodes, edges, neighbors } = useMemo(() => {
    const nodes: GNode[] = [
      ...groups.map((g) => ({ id: `hub:${g.id}`, label: g.label, group: g.id, hub: true, size: 18, projects: [] })),
      ...concepts.map((c) => ({
        id: c.id,
        label: c.label,
        group: c.group,
        hub: false,
        size: 7 + Math.min(6, c.projects.length) * 2,
        projects: c.projects,
      })),
    ];
    const edges: GLink[] = [
      ...concepts.map((c) => ({ source: c.id, target: `hub:${c.group}`, hub: true })),
      ...links.map(([a, b]) => ({ source: a, target: b, hub: false })),
    ];
    const neighbors = new Map<string, Set<string>>();
    nodes.forEach((n) => neighbors.set(n.id, new Set([n.id])));
    edges.forEach((e) => {
      const a = e.source as string;
      const b = e.target as string;
      neighbors.get(a)?.add(b);
      neighbors.get(b)?.add(a);
    });
    return { nodes, edges, neighbors };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rootStyle = getComputedStyle(document.documentElement);
    const pixelFont = rootStyle.getPropertyValue("--font-pixel").trim() || "monospace";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    const anchors = new Map<GroupId, { x: number; y: number }>();

    // Label widths drive collision, so labels don't pile up.
    const labelW = new Map<string, number>();
    const measure = () => {
      for (const n of nodes) {
        ctx.font = `${n.hub ? 600 : 500} ${n.hub ? 22 : 14}px ${pixelFont}`;
        labelW.set(n.id, ctx.measureText(n.label).width);
      }
    };

    // Groups sit on a 3 x 2 grid: gen ai on top, the supporting layers below.
    const GRID: Record<GroupId, [number, number]> = {
      retrieval: [0, 0],
      agents: [1, 0],
      evaluation: [2, 0],
      infra: [0, 1],
      backend: [1, 1],
      other: [2, 1],
    };
    const placeAnchors = () => {
      groups.forEach((g) => {
        const [c, r] = GRID[g.id];
        anchors.set(g.id, { x: width * (0.18 + c * 0.32), y: height * (0.27 + r * 0.48) });
      });
      // d3 caches targets and radii when a force is (re)configured.
      (sim.force("x") as ReturnType<typeof forceX<GNode>>).x((d) => anchors.get(d.group)!.x);
      (sim.force("y") as ReturnType<typeof forceY<GNode>>).y((d) => anchors.get(d.group)!.y);
      (sim.force("collide") as ReturnType<typeof forceCollide<GNode>>).radius((d) =>
        Math.max(d.size / 2 + 8, (labelW.get(d.id) ?? 60) / 2 + 6),
      );
    };

    const sim: Simulation<GNode, GLink> = forceSimulation<GNode, GLink>(nodes)
      .force(
        "link",
        forceLink<GNode, GLink>(edges)
          .id((d) => d.id)
          .distance((l) => (l.hub ? 70 : 90))
          .strength((l) => (l.hub ? 0.35 : 0.015)),
      )
      .force("charge", forceManyBody<GNode>().strength((d) => (d.hub ? -260 : -70)).distanceMax(260))
      .force("collide", forceCollide<GNode>(24).strength(0.9).iterations(2))
      .force("x", forceX<GNode>(0).strength((d) => (d.hub ? 0.5 : 0.09)))
      .force("y", forceY<GNode>(0).strength((d) => (d.hub ? 0.5 : 0.13)))
      .alphaDecay(0.03)
      .stop();

    const clamp = () => {
      for (const n of nodes) {
        const half = Math.max(n.size / 2, (labelW.get(n.id) ?? 0) / 2) + 8;
        n.x = Math.max(half, Math.min(width - half, n.x ?? 0));
        n.y = Math.max(16, Math.min(height - 70, n.y ?? 0));
      }
    };

    const litSet = (): Set<string> | null => {
      const { hover, selected: sel, project: proj } = live.current;
      if (proj) {
        const s = new Set<string>();
        for (const c of concepts) if (c.projects.includes(proj)) {
          s.add(c.id);
          s.add(`hub:${c.group}`);
        }
        return s;
      }
      const focus = hover ?? sel;
      if (focus) return neighbors.get(focus) ?? null;
      return null;
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const lit = litSet();
      const { hover, selected: sel } = live.current;

      // links
      ctx.lineWidth = 1;
      for (const e of edges) {
        const a = e.source as GNode;
        const b = e.target as GNode;
        const on = lit ? lit.has(a.id) && lit.has(b.id) : false;
        ctx.strokeStyle = lit
          ? on
            ? GROUP[a.hub ? a.group : b.hub ? b.group : a.group].color
            : "rgba(28,36,49,0.05)"
          : e.hub
            ? "rgba(28,36,49,0.22)"
            : "rgba(28,36,49,0.12)";
        ctx.beginPath();
        ctx.moveTo(Math.round(a.x ?? 0) + 0.5, Math.round(a.y ?? 0) + 0.5);
        ctx.lineTo(Math.round(b.x ?? 0) + 0.5, Math.round(b.y ?? 0) + 0.5);
        ctx.stroke();
      }

      // nodes
      for (const n of nodes) {
        const on = !lit || lit.has(n.id);
        ctx.globalAlpha = on ? 1 : 0.16;
        const s = n.size;
        const x = Math.round((n.x ?? 0) - s / 2);
        const y = Math.round((n.y ?? 0) - s / 2);
        const color = GROUP[n.group].color;
        if (n.hub) {
          ctx.fillStyle = "#1c2431";
          ctx.fillRect(x - 3, y - 3, s + 6, s + 6);
          ctx.fillStyle = color;
          ctx.fillRect(x, y, s, s);
          ctx.fillStyle = "#f5f1e4";
          ctx.fillRect(x + 4, y + 4, s - 8, s - 8);
          ctx.fillStyle = color;
          ctx.fillRect(x + 6, y + 6, s - 12, s - 12);
        } else {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, s, s);
          const b = Math.max(2, Math.round(s / 6));
          ctx.fillStyle = shadeHex(color, 0.3);
          ctx.fillRect(x, y, s, b);
          ctx.fillRect(x, y, b, s);
          ctx.fillStyle = shadeHex(color, -0.3);
          ctx.fillRect(x, y + s - b, s, b);
          ctx.fillRect(x + s - b, y, b, s);
          if (n.id === sel || n.id === hover) {
            ctx.strokeStyle = "#1c2431";
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 3, y - 3, s + 6, s + 6);
            ctx.lineWidth = 1;
          }
        }
        // label centred under the square, with a paper halo over links
        const fs = n.hub ? 22 : 14;
        ctx.font = `${n.hub ? 600 : 500} ${fs}px ${pixelFont}`;
        ctx.textBaseline = "top";
        ctx.textAlign = "center";
        const lx = Math.round(n.x ?? 0);
        const ly = Math.round((n.y ?? 0) + s / 2 + (n.hub ? 7 : 5));
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(245,241,228,0.92)";
        ctx.lineWidth = 5;
        ctx.strokeText(n.label, lx, ly);
        ctx.fillStyle = n.hub ? color : "#1c2431";
        ctx.fillText(n.label, lx, ly);
        ctx.lineWidth = 1;
      }
      ctx.globalAlpha = 1;
    };
    redraw.current = draw;

    const resize = () => {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const first = width === 0;
      width = r.width;
      height = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      measure();
      placeAnchors();
      if (first) {
        // seed near anchors so the first layout settles calmly
        for (const n of nodes) {
          const a = anchors.get(n.group)!;
          n.x = a.x + (Math.random() - 0.5) * 80;
          n.y = a.y + (Math.random() - 0.5) * 80;
        }
        sim.alpha(1);
        for (let i = 0; i < 400; i++) {
          sim.tick();
          clamp();
        }
      } else {
        sim.alpha(0.4);
        if (!reduce) sim.restart();
        else {
          for (let i = 0; i < 120; i++) sim.tick();
          clamp();
        }
      }
      draw();
    };

    sim.on("tick", () => {
      clamp();
      draw();
    });

    const ro = new ResizeObserver(() => resize());
    ro.observe(stage);
    document.fonts?.ready.then(() => {
      if (!width) return;
      measure();
      placeAnchors();
      sim.alpha(0.3);
      if (reduce) {
        for (let i = 0; i < 150; i++) sim.tick();
        clamp();
        draw();
      } else sim.restart();
    });

    // pointer interaction
    let drag: GNode | null = null;
    let downAt: { x: number; y: number } | null = null;
    let moved = 0;

    const pos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const hit = (p: { x: number; y: number }) => {
      let best: GNode | null = null;
      let bestD = Infinity;
      for (const n of nodes) {
        const pad = n.size / 2 + 6;
        const dx = p.x - (n.x ?? 0);
        const dy = p.y - (n.y ?? 0);
        const lw = (labelW.get(n.id) ?? 60) / 2;
        const inLabel = Math.abs(dx) < lw && dy > n.size / 2 && dy < n.size / 2 + (n.hub ? 30 : 22);
        if ((Math.abs(dx) < pad && Math.abs(dy) < pad) || inLabel) {
          const d = dx * dx + dy * dy;
          if (d < bestD) {
            best = n;
            bestD = d;
          }
        }
      }
      return best;
    };

    const onMove = (e: PointerEvent) => {
      const p = pos(e);
      if (drag) {
        moved += Math.abs(e.movementX) + Math.abs(e.movementY);
        drag.fx = p.x;
        drag.fy = p.y;
        if (reduce) {
          drag.x = p.x;
          drag.y = p.y;
          draw();
        }
        return;
      }
      const n = hit(p);
      const id = n?.id ?? null;
      canvas.classList.toggle("is-pointer", !!n);
      if (id !== live.current.hover) {
        live.current.hover = id;
        draw();
      }
    };
    const onDown = (e: PointerEvent) => {
      const p = pos(e);
      downAt = p;
      moved = 0;
      const n = hit(p);
      if (n) {
        drag = n;
        n.fx = n.x;
        n.fy = n.y;
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add("is-dragging");
        if (!reduce) sim.alphaTarget(0.25).restart();
      }
    };
    const onUp = (e: PointerEvent) => {
      const n = drag;
      if (drag) {
        drag.fx = null;
        drag.fy = null;
        drag = null;
        canvas.classList.remove("is-dragging");
        if (!reduce) sim.alphaTarget(0);
      }
      if (downAt && moved < 6) {
        const target = n ?? hit(pos(e));
        setSelected(target ? target.id : null);
        if (target?.hub) setProject(null);
      }
      downAt = null;
    };
    const onLeave = () => {
      if (live.current.hover) {
        live.current.hover = null;
        draw();
      }
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      sim.stop();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [nodes, edges, neighbors, listView]);

  const sel = selected ? nodes.find((n) => n.id === selected) : null;
  const selConcept = sel && !sel.hub ? concepts.find((c) => c.id === sel.id) : null;
  const selGroup = sel?.hub ? GROUP[sel.group] : null;

  return (
    <section id="know" className="section section--alt" aria-labelledby="know-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="know-title" className="h2">
            what i know.
          </h2>
          <p className="lede">
            every square links to a repo that uses it. if it isn&apos;t in a repo, it isn&apos;t here. bigger squares show up in more
            projects.
          </p>
        </div>

        <div className="kg-tools">
          <div className="chips" role="group" aria-label="show one project's part of the graph">
            <button type="button" className="chip" aria-pressed={project === null} onClick={() => setProject(null)}>
              everything
            </button>
            {graphProjects.map((p) => (
              <button
                key={p.id}
                type="button"
                className="chip"
                aria-pressed={project === p.id}
                onClick={() => {
                  setProject(project === p.id ? null : p.id);
                  setSelected(null);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="kg-tools">
          <ul className="kg-legend" aria-label="groups">
            {groups.map((g) => (
              <li key={g.id}>
                <i style={{ background: g.color }} />
                {g.label}
              </li>
            ))}
          </ul>
          <button type="button" className="chip kg-toggle" aria-pressed={listView} onClick={() => setListView((v) => !v)}>
            {listView ? "show the graph" : "show as a list"}
          </button>
        </div>

        {!listView ? (
          <div ref={stageRef} className="kg-stage frame notch-2">
            <div className="frame-in notch-2">
              <canvas
                ref={canvasRef}
                className="kg-canvas"
                role="img"
                aria-label="a graph of concepts grouped into retrieval, agents, evaluation, llm infra, backend and other. the same content is available as a list."
              />
              <p className="kg-hint">hover to see neighbours, click for the story, drag to rearrange</p>
              {sel ? (
                <div className="kg-card frame notch-2">
                  <div className="frame-in notch-2">
                    <div className="kg-card-top">
                      <div>
                        <p className="kg-card-group" style={{ color: GROUP[sel.group].color }}>
                          {selGroup ? "group" : GROUP[sel.group].label}
                        </p>
                        <h3>{sel.label}</h3>
                      </div>
                      <button type="button" className="kg-close" aria-label="close" onClick={() => setSelected(null)}>
                        <Icon name="close" />
                      </button>
                    </div>
                    {selConcept ? (
                      <>
                        <p>{selConcept.note}</p>
                        <UsedIn ids={selConcept.projects} />
                      </>
                    ) : selGroup ? (
                      <>
                        <p>{concepts.filter((c) => c.group === selGroup.id).length} concepts, each proven in at least one repo.</p>
                        <div className="kg-used">
                          <ul>
                            {concepts
                              .filter((c) => c.group === selGroup.id)
                              .map((c) => (
                                <li key={c.id}>
                                  <a
                                    href="#know"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setSelected(c.id);
                                    }}
                                  >
                                    {c.label}
                                  </a>
                                </li>
                              ))}
                          </ul>
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="kg-list" hidden={!listView}>
          {groups.map((g) => (
            <div className="kg-list-group" key={g.id}>
              <h3 className="h3">
                <i style={{ background: g.color }} />
                {g.label}
              </h3>
              <ul>
                {concepts
                  .filter((c) => c.group === g.id && (!project || c.projects.includes(project)))
                  .map((c) => (
                    <li key={c.id}>
                      <details>
                        <summary>
                          {c.label}
                          <span>
                            {c.projects.length} {c.projects.length === 1 ? "project" : "projects"}
                          </span>
                        </summary>
                        <p>{c.note}</p>
                        <UsedIn ids={c.projects} />
                      </details>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
