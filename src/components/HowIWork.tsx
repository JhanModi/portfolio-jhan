"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { repo, steps, type BuildKind, type Example } from "@/data/portfolio";
import { Icon } from "./Icon";
import { scrollToY } from "./Chrome";

const PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

const KIND_COLOR: Record<BuildKind, string> = {
  rag: "var(--river)",
  agents: "var(--brick)",
  "llm ops": "#d4892a",
  "no llm": "#8a6f52",
};

export function StepExamples({ n, examples, swap }: { n: number; examples: Example[]; swap?: boolean }) {
  return (
    <div className={`artifact frame notch-2 ${swap ? "art-swap" : ""}`}>
      <div className="frame-in notch-2">
        <div className="art-head">
          <i />
          <i />
          <i />
          <span>step {n}, in my repos</span>
        </div>
        <ul className="ex-list">
          {examples.map((e) => (
            <li key={e.project + e.text} className="ex-row">
              <p className="ex-meta">
                <span className="ex-kind" style={{ "--k": KIND_COLOR[e.kind] } as CSSProperties}>
                  {e.kind}
                </span>
                <a className="ex-proj" href={repo(e.repo)} target="_blank" rel="noreferrer">
                  {e.project} <Icon name="upRight" />
                </a>
              </p>
              <p className="ex-text">{e.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function HowIWork() {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(PINNED);
    const onScroll = () => {
      const el = trackRef.current;
      if (!el || !mq.matches) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const progress = Math.min(0.9999, Math.max(0, -rect.top / total));
      setActive(Math.floor(progress * steps.length));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const go = (i: number) => {
    const el = trackRef.current;
    if (!el || !window.matchMedia(PINNED).matches) {
      setActive(i);
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    scrollToY(top + (total * (i + 0.5)) / steps.length);
  };

  return (
    <section id="how" className="how" aria-labelledby="how-title">
      <div ref={trackRef} className="how-track" style={{ "--n": steps.length } as CSSProperties}>
        <div className="how-sticky wrap">
          <div>
            <div className="how-intro">
              <h2 id="how-title" className="h2">
                how i work.
              </h2>
              <p className="lede" style={{ marginTop: 18 }}>
                the same seven steps whether it&apos;s rag, an agent or the infrastructure under them. each one comes with where it shows up in my repos.
              </p>
            </div>
            <ol className="how-list">
              {steps.map((s, i) => (
                <li key={s.title}>
                  <button
                    type="button"
                    className="step-btn"
                    aria-current={i === active ? "step" : undefined}
                    onClick={() => go(i)}
                  >
                    <span className="step-n">{i + 1}</span>
                    <span className="step-title">{s.title}</span>
                  </button>
                  <p className="step-body">{s.body}</p>
                  <div className="step-inline-art">
                    <StepExamples n={i + 1} examples={s.examples} />
                  </div>
                </li>
              ))}
            </ol>
            <div className="how-progress" aria-hidden="true">
              {steps.map((s, i) => (
                <i key={s.title} className={i <= active ? "on" : undefined} />
              ))}
            </div>
          </div>
          <div className="how-panel" aria-live="polite">
            <StepExamples key={active} n={active + 1} examples={steps[active].examples} swap />
          </div>
        </div>
      </div>
    </section>
  );
}
