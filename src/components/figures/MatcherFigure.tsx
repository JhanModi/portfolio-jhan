"use client";

import { useId, useState } from "react";

// One made-up resume and six skills, judged three ways. Everything here is invented to show
// the idea: a similarity score, then an llm reading the evidence, then the llm with a quote check.
const RESUME = [
  "wrote reporting queries in sql",
  "built web apps with flask",
  "wrote a dockerfile for each service",
  "built the front end in javascript",
];

type Case = {
  skill: string;
  has: boolean;
  score: number; // similarity between the skill and the closest resume line
  says: boolean; // what the llm answers
  why: string; // the llm's reason
  quote?: string; // the line it cites when it says yes
};

const CASES: Case[] = [
  { skill: "sql", has: true, score: 0.71, says: true, why: "the resume says it outright.", quote: RESUME[0] },
  { skill: "python", has: true, score: 0.46, says: true, why: "flask is a python framework.", quote: RESUME[1] },
  { skill: "docker", has: true, score: 0.52, says: true, why: "writing dockerfiles is using docker.", quote: RESUME[2] },
  { skill: "java", has: false, score: 0.61, says: false, why: "javascript is a different language." },
  {
    skill: "django",
    has: false,
    score: 0.58,
    says: true,
    why: "flask and django are both python web frameworks.",
    quote: "built web apps with django",
  },
  { skill: "figma", has: false, score: 0.29, says: false, why: "nothing about design tools." },
];

const MODES = [
  { id: "score", label: "similarity score" },
  { id: "llm", label: "llm reads it" },
  { id: "check", label: "llm + quote check" },
] as const;
type Mode = (typeof MODES)[number]["id"];

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const found = (c: Case) => !!c.quote && RESUME.includes(c.quote);
const rightAt = (t: number) => CASES.filter((c) => c.score >= t === c.has).length;
const BEST = Math.max(...Array.from({ length: 101 }, (_, i) => rightAt(i / 100)));

function decide(c: Case, mode: Mode, t: number) {
  if (mode === "score") return c.score >= t;
  if (mode === "llm") return c.says;
  return c.says && found(c); // a yes only counts if its quote is really in the resume
}

export function MatcherFigure() {
  const [mode, setMode] = useState<Mode>("score");
  const [t, setT] = useState(0.5);
  const id = useId();
  const right = CASES.filter((c) => decide(c, mode, t) === c.has).length;
  const n = CASES.length;

  const result =
    mode === "score"
      ? `${right} of ${n} right at ${t.toFixed(2)}. the best any threshold can do is ${BEST} of ${n}.`
      : mode === "llm"
        ? `${right} of ${n} right. it reads flask as python, but talks itself into django.`
        : `${right} of ${n} right. the django quote isn't in the resume, so plain code turns it down.`;

  return (
    <div className={`thr thr--${mode}`}>
      <div className="mx-resume">
        <p className="mx-resume-head">the resume (made up)</p>
        <ul>
          {RESUME.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <div className="mx-tabs" role="group" aria-label="how the matcher decides">
        {MODES.map((m, i) => (
          <button
            key={m.id}
            type="button"
            className="mx-tab"
            aria-pressed={mode === m.id}
            onClick={() => setMode(m.id)}
          >
            <span className="mx-tab-n" aria-hidden="true">
              {i + 1}
            </span>
            {m.label}
          </button>
        ))}
      </div>

      <ul className="thr-rows" aria-label="six skills and the matcher's decision for each">
        {CASES.map((c) => {
          const yes = decide(c, mode, t);
          const ok = yes === c.has;
          return (
            <li key={c.skill} className="thr-row">
              <span className="thr-skill">
                <span className={`thr-dot ${c.has ? "thr-dot--has" : "thr-dot--lacks"}`} aria-hidden="true" />
                {c.skill}
              </span>

              {mode === "score" ? (
                <span className="thr-track" aria-hidden="true">
                  <span className="thr-zone thr-zone--covered" style={{ left: pct(t) }} />
                  <span className="thr-cut" style={{ left: pct(t) }} />
                  <span
                    className={`thr-pin ${c.has ? "thr-pin--has" : "thr-pin--lacks"}`}
                    style={{ left: pct(c.score) }}
                  />
                </span>
              ) : (
                <span className="mx-why">
                  {mode === "check" && c.says && c.quote ? (
                    <>
                      <q className="mx-quote">{c.quote}</q>{" "}
                      <span className={`mx-found ${found(c) ? "is-found" : "is-missing"}`}>
                        {found(c) ? "found" : "not in the resume"}
                      </span>
                    </>
                  ) : (
                    c.why
                  )}
                </span>
              )}

              <span className={`thr-verdict ${ok ? "is-right" : "is-wrong"}`}>
                <span className="sr-only">
                  {c.has ? "has it" : "doesn't have it"}
                  {mode === "score" ? `, score ${c.score.toFixed(2)}` : ""}:{" "}
                </span>
                {yes ? "pass" : "fail"}, {ok ? "right" : "wrong"}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="thr-key" aria-hidden="true">
        <span>
          <span className="thr-dot thr-dot--has" /> has the skill
        </span>
        <span>
          <span className="thr-dot thr-dot--lacks" /> doesn&apos;t
        </span>
        {mode === "score" && <span>right of the line passes</span>}
      </div>

      {mode === "score" && (
        <div className="thr-control">
          <label htmlFor={id}>threshold</label>
          <input
            id={id}
            className="thr-range"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={t}
            onChange={(e) => setT(Number(e.target.value))}
          />
          <output htmlFor={id}>{t.toFixed(2)}</output>
        </div>
      )}

      <p className="thr-result" aria-live="polite">
        {result}
      </p>
    </div>
  );
}
