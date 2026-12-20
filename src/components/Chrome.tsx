"use client";

import { useEffect, useState } from "react";
import Lenis from "lenis";
import { Icon } from "./Icon";

/** Smooth scrolling (skipped for reduced motion) and the first-load loader. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -80 }, lerp: 0.12 });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);
  return null;
}

/** Scroll to a y position through Lenis when it's running. */
export function scrollToY(y: number) {
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) lenis.scrollTo(y, { duration: 0.8 });
  else window.scrollTo({ top: y });
}

export function Loader() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const started = performance.now();
    const finish = () => {
      const wait = Math.max(0, 950 - (performance.now() - started));
      window.setTimeout(() => setDone(true), wait);
    };
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    return () => window.removeEventListener("load", finish);
  }, []);
  return (
    <div className={`loader ${done ? "is-done" : ""}`} aria-hidden="true">
      <div className="loader-box">
        <p className="loader-text">warming up the model…</p>
        <div className="loader-bar frame notch">
          <div className="frame-in">
            <span className="loader-fill" />
          </div>
        </div>
      </div>
    </div>
  );
}

const LINKS = [
  { id: "projects", label: "projects" },
  { id: "experience", label: "experience" },
  { id: "how", label: "how i work" },
  { id: "know", label: "what i know" },
  { id: "notes", label: "notes" },
];

/** base is "" on the home page and "/" on other pages, so the section links lead home. */
export function Nav({ base = "" }: { base?: string }) {
  const href = (id: string) => (base && id === "notes" ? "/notes" : `${base}#${id}`);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const down = y > lastY;
      if (Math.abs(y - lastY) > 6) {
        setHidden(down && y > 240);
        lastY = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className={`nav ${hidden && !open ? "is-hidden" : ""}`}>
        <nav className="nav-frame frame notch-2" aria-label="main">
          <div className="frame-in notch-2 nav-in">
            <a href={base || "#top"} className="nav-logo" onClick={() => setOpen(false)}>
              <Icon name="home" />
              jhan.
            </a>
            <ul className="nav-links">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a href={href(l.id)}>{l.label}</a>
                </li>
              ))}
            </ul>
            <div className="nav-right">
              <a href={href("contact")} className="btn btn--solid btn--small frame notch-2" onClick={() => setOpen(false)}>
                <span className="frame-in notch-2">
                  say hi <Icon name="right" />
                </span>
              </a>
              <button
                type="button"
                className="nav-menu-btn"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "close menu" : "open menu"}
                onClick={() => setOpen((o) => !o)}
              >
                <Icon name={open ? "close" : "menu"} />
              </button>
            </div>
          </div>
        </nav>
      </header>
      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        {LINKS.map((l) => (
          <a key={l.id} href={href(l.id)} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <a href={href("contact")} onClick={() => setOpen(false)} style={{ color: "var(--brick)" }}>
          say hi
        </a>
      </div>
    </>
  );
}

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn--night frame notch-2"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      }}
    >
      <span className="frame-in notch-2">
        {copied ? "copied" : "copy email"} <Icon name={copied ? "check" : "copy"} />
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? "email address copied" : ""}
      </span>
    </button>
  );
}
