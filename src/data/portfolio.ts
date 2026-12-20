// One source of truth for the whole site. Every number here is quoted from a
// README in github.com/JhanModi (checked 2026-12-18). If a README changes,
// change it here and the cards, ticker, steps and graph all follow.

export const GH = "https://github.com/JhanModi";
export const repo = (name: string) => `${GH}/${name}`;

export const profile = {
  name: "jhan",
  fullName: "Jhan Modi",
  tagline: "i build llm systems (rag, agents, evals) and then measure whether they actually work.",
  sub: "studying for an m.s. in computer science at northeastern, in boston. looking for gen ai and applied ai engineer roles.",
  email: "jhannimeshmodi@gmail.com",
  github: GH,
  linkedin: "https://linkedin.com/in/jhan-modi-28aa05292",
  // Add your resume as public/resume.pdf and set this to "/resume.pdf" to show the button.
  resume: "" as string,
};

export const ticker = [
  { n: "15 of 17", label: "held-out answers right" },
  { n: "F1 0.73", label: "on 200 unseen issues" },
  { n: "6 of 6", label: "unanswerable questions refused" },
  { n: "give-ups 13% → 0", label: "after forcing a final answer" },
  { n: "4B model", label: "$0 to run" },
];

/* ------------------------------------------------------------------ */
/* Projects                                                             */
/* ------------------------------------------------------------------ */

export type Cell = "right" | "wrong" | "refused";

export type FeaturedVisual =
  | { kind: "cells"; groups: { label: string; cells: Cell[] }[]; legend: { cell: Cell; label: string }[] }
  | { kind: "bars"; title: string; bars: { label: string; value: number; ci?: [number, number]; best?: boolean }[]; max: number }
  | { kind: "terminal"; lines: { t: "cmd" | "out" | "ok" | "dim"; s: string }[] };

export type Featured = {
  id: string;
  name: string;
  repo: string;
  live?: string;
  headline: string;
  headlineLabel: string;
  line: string;
  tags: string[];
  finePrint: string[];
  visual: FeaturedVisual;
};

const holdoutCells: Cell[] = [
  ...Array<Cell>(15).fill("right"),
  ...Array<Cell>(2).fill("wrong"),
];

export const featured: Featured[] = [
  {
    id: "filings-rag",
    name: "filings rag",
    repo: "financial-rag",
    live: "https://financial-rag-2e8vc6qefxp2tldftdydmk.streamlit.app/",
    headline: "15 of 17",
    headlineLabel: "held-out answers right, and all 6 unanswerable ones refused",
    line: "questions over ten 10-K filings, answered with cited passages or an honest refusal. dense + bm25 search, reranking, and an eval harness; hit@5 went from 34% to 59% across 9 dev runs.",
    tags: ["rag", "evals", "qdrant", "groq", "live demo"],
    finePrint: [
      "it doesn't mean the system is 88% accurate: with 17 questions the 95% interval is 66% to 97%.",
      "across all 49 answerable questions, dev and holdout together, it's 69%. it refuses too often.",
      "the free demo may take a minute to wake up, and answers 50 questions a day across all visitors.",
    ],
    visual: {
      kind: "cells",
      groups: [
        { label: "17 answerable", cells: holdoutCells },
        { label: "6 unanswerable", cells: Array<Cell>(6).fill("refused") },
      ],
      legend: [
        { cell: "right", label: "right, with citations" },
        { cell: "wrong", label: "refused, evidence ranked out of the top 5" },
        { cell: "refused", label: "correctly refused" },
      ],
    },
  },
  {
    id: "issue-triage",
    name: "issue triage agent",
    repo: "issue-triage-agent",
    headline: "F1 0.73",
    headlineLabel: "label macro-F1 on 200 held-out uv issues",
    line: "labels, duplicates and missing info for new github issues, scored against what the uv maintainers actually did. a study of when an agent is worth it, on a 4B model on a laptop, for $0.",
    tags: ["agents", "evals", "ollama", "bm25"],
    finePrint: [
      "the agent costs 5 to 10 times as much as the fixed workflow: 5.1 model calls and 14,000 input tokens an issue.",
      "duplicates are still the weak spot: on dev it finds 15 of 70, and 139 of the 154 it names are wrong by the answer key.",
      "the test set is small and skews easy (200 issues, 14 duplicates).",
    ],
    visual: {
      kind: "bars",
      title: "label macro-F1, test split",
      max: 1,
      bars: [
        { label: "always \"bug\"", value: 0.26 },
        { label: "fixed workflow", value: 0.65, ci: [0.55, 0.73] },
        { label: "agent + limits", value: 0.73, ci: [0.64, 0.8], best: true },
      ],
    },
  },
  {
    id: "cartly",
    name: "cartly + llm gateway",
    repo: "cartly-ai-support",
    headline: "suggest, check, approve",
    headlineLabel: "the ai drafts and suggests refunds, code checks them, and a person approves each one",
    line: "an ai support inbox for a fictional store, running on my own openai-compatible gateway: fast, premium and auto routing, failover, circuit breakers and a context-window guard.",
    tags: ["langgraph", "routing", "failover", "pii"],
    finePrint: [
      "the store, its customers and the 14 inbox emails are fictional. sending a reply is simulated.",
      "the gateway is at step 3 of 8: non-streaming chat completions only, breaker state is per process.",
      "ai cost is a shadow price (tokens × public list price); the free plans used here bill nothing.",
    ],
    visual: {
      kind: "terminal",
      lines: [
        { t: "dim", s: "# every ai request goes through the gateway" },
        { t: "out", s: "x-gateway-route: auto>fast:short_simple" },
        { t: "out", s: "x-gateway-attempts: groq:503,ollama:200" },
        { t: "dim", s: "# the agent suggested it; a person approved" },
        { t: "ok", s: "Refunded $38.99 to Visa ending 4417" },
      ],
    },
  },
];

export type ShelfVisual = "terminal" | "chess" | "hand" | "phone";

export type ShelfItem = {
  id: string;
  name: string;
  repo: string;
  live?: string;
  kind: string;
  stack: string;
  year: string;
  line: string;
  note?: string;
  visual: ShelfVisual;
  terminal?: { t: "cmd" | "out" | "ok" | "dim"; s: string }[];
};

export const shelf: ShelfItem[] = [
  {
    id: "bolo-challan",
    name: "bolo challan",
    repo: "bolo-challan",
    kind: "where i chose not to use an llm",
    stack: "plain js pwa, web speech",
    year: "2026",
    line: "voice billing for a gujarati flour mill. quantities come from a small grammar, not a model, because a wrong number on a bill is worse than asking again.",
    note: "hardened for a field pilot; not yet tested in the shop.",
    visual: "phone",
  },
  {
    id: "tempo",
    name: "tempo",
    repo: "CHESS-REVIEW",
    live: "https://chess-review-web.vercel.app",
    kind: "chess analysis",
    stack: "next.js, nestjs, stockfish 18 wasm",
    year: "2026",
    line: "import your games and stockfish 18 analyses them in the browser: accuracy, 11 move classes, turning points and a 3,803-opening book.",
    visual: "chess",
  },
  {
    id: "try-on",
    name: "jewellery try-on",
    repo: "jewellery-try-on-mediapipe-",
    kind: "computer vision",
    stack: "django, mediapipe, opencv",
    year: "2025",
    line: "rings, necklaces and earrings placed from hand, pose and face landmarks instead of fixed coordinates.",
    visual: "hand",
  },
];

/* ------------------------------------------------------------------ */
/* Experience                                                           */
/* ------------------------------------------------------------------ */

export const experience = [
  {
    company: "lemon technologies",
    role: "python developer intern",
    place: "surat, india",
    dates: "jan – jun 2026",
    summary: "slow manual filing and audit work for enterprise finance teams, automated in python, django and postgresql.",
    points: [
      { n: "85%+", s: "less processing time on statutory filing workflows" },
      { n: "2–4 days → 10–30 min", s: "to prepare audit working papers" },
      { n: "20+", s: "report handlers freed of N+1 query bottlenecks in the django orm" },
    ],
  },
  {
    company: "bosleo tech",
    role: "web development intern",
    place: "surat, india",
    dates: "jun – jul 2024",
    summary: "front-end work on a client product with a small team.",
    points: [
      { n: "6", s: "responsive angular modules shipped" },
      { n: "12", s: "critical defects fixed with a team of 5" },
    ],
  },
];

export const education = [
  { school: "northeastern university", what: "m.s. computer science", dates: "sep 2026 – dec 2028 (expected)", place: "boston" },
  { school: "sarvajanik college of engineering and technology", what: "b.tech computer engineering, cgpa 9.44 / 10", dates: "2022 – 2026", place: "surat" },
];

export const rightNow = [
  { k: "studying", v: "m.s. in computer science at northeastern, since sep 2026." },
  { k: "building", v: "the llm gateway: step 3 of 8 done (tiers, routing, failover). step 4 is pii redaction." },
  { k: "looking for", v: "gen ai and applied ai engineer roles." },
];

/* ------------------------------------------------------------------ */
/* How I work                                                           */
/* ------------------------------------------------------------------ */

// The process is general; the examples show where each step lands in a real repo,
// whatever kind of build it is.
export type BuildKind = "rag" | "agents" | "llm ops" | "no llm";

export type Example = { kind: BuildKind; project: string; repo: string; text: string };

export const steps: { title: string; body: string; examples: Example[] }[] = [
  {
    title: "define done",
    body: "before any code: who it's for, what a good answer looks like and what it must never do. each phase ends at a gate i can check.",
    examples: [
      { kind: "rag", project: "filings rag", repo: "financial-rag", text: "a wrong number is worse than no answer, so it answers only from passages it retrieved, cites each one, or says the filings don't hold it." },
      { kind: "agents", project: "cartly", repo: "cartly-ai-support", text: "the rule the whole app is built on: the ai suggests; code checks; a person approves." },
      { kind: "no llm", project: "bolo challan", repo: "bolo-challan", text: "before trusting the voice input: record 30–50 real orders with the chakki running and measure item and quantity accuracy." },
    ],
  },
  {
    title: "build the eval first",
    body: "an answer key from real outcomes or hand labels, written before the system. if a model does the grading, it's checked against hand labels first.",
    examples: [
      { kind: "agents", project: "triage agent", repo: "issue-triage-agent", text: "scored against what the uv maintainers actually did, on 200 issues opened after the model was released." },
      { kind: "llm ops", project: "llm gateway", repo: "llm-gateway-cost-control", text: "a routing eval on hand-labelled prompts, labelled from what the fast model actually produced, never from the router's choice." },
      { kind: "rag", project: "filings rag", repo: "financial-rag", text: "a local llm judge, checked against 122 hand labels. it still passes one wrong answer, so the headline number is the hand grade." },
    ],
  },
  {
    title: "start with the simplest thing",
    body: "a baseline proves the harness works end to end and sets the floor. a fixed workflow before an agent, a rule before a model call.",
    examples: [
      { kind: "agents", project: "triage agent", repo: "issue-triage-agent", text: "always \"bug\" scored F1 0.21 on dev, and every system had to beat it. running it first proved the harness before any model calls." },
      { kind: "llm ops", project: "llm gateway", repo: "llm-gateway-cost-control", text: "auto routing is 7 deterministic rules, first match wins. its eval counts under-routing and over-routing separately." },
      { kind: "rag", project: "filings rag", repo: "financial-rag", text: "fixed chunks, dense search, a 4B model: hit@5 34%. every later run was measured against that floor." },
    ],
  },
  {
    title: "one change per run",
    body: "every change is a run in a table, kept even when it's worse, because a bad result explains the next step.",
    examples: [
      { kind: "rag", project: "filings rag", repo: "financial-rag", text: "a structured parser dropped hit@5 from 34% to 16%. kept anyway: its row labels were what keyword search needed, and hybrid search reached 38%." },
      { kind: "agents", project: "triage agent", repo: "issue-triage-agent", text: "from a fixed workflow to an agent one change at a time, with each result picking the next experiment." },
      { kind: "llm ops", project: "llm gateway", repo: "llm-gateway-cost-control", text: "docs/decisions.md holds one entry per design decision, so the reasons stay next to the code." },
    ],
  },
  {
    title: "rules in code, not prompts",
    body: "the model proposes, code decides: schemas, checked tools, scoped data, approvals. a few lines of code often beat another model call.",
    examples: [
      { kind: "agents", project: "triage agent", repo: "issue-triage-agent", text: "a free rule in code beat two extra model calls: missing-info F1 0.160, against 0.121 and 0.067." },
      { kind: "agents", project: "cartly", repo: "cartly-ai-support", text: "the customer is fixed in code from the email address, so a prompt can't reach anyone else's records." },
      { kind: "llm ops", project: "llm gateway", repo: "llm-gateway-cost-control", text: "a bad request (400, 404, 422) never triggers failover, and upstream error text never reaches the client." },
    ],
  },
  {
    title: "measure cost, speed and failure",
    body: "accuracy isn't the only number. every call is logged with tokens, latency and provider, and i check what happens when a provider dies.",
    examples: [
      { kind: "agents", project: "triage agent", repo: "issue-triage-agent", text: "the agent cost 5–10× the workflow: 5.1 calls and 14,000 input tokens an issue, against 1 call and 1,300." },
      { kind: "llm ops", project: "llm gateway", repo: "llm-gateway-cost-control", text: "breakers open after 3 straight failures. on windows, a dead local provider costs about 2 s before failover kicks in." },
      { kind: "agents", project: "cartly", repo: "cartly-ai-support", text: "every ai request is priced at public list prices and set against staff time saved, counting only drafts people kept." },
    ],
  },
  {
    title: "ship it, then say what's weak",
    body: "if there's a holdout, it's scored once, at the end. then the caveats go in the readme, next to the number.",
    examples: [
      { kind: "rag", project: "filings rag", repo: "financial-rag", text: "88% by hand on the holdout, scored once. with 17 questions the 95% interval is 66% to 97%, and the readme says so." },
      { kind: "agents", project: "triage agent", repo: "issue-triage-agent", text: "duplicates are still the weak spot: on dev it finds 15 of 70." },
      { kind: "llm ops", project: "llm gateway", repo: "llm-gateway-cost-control", text: "breaker state is per process, and the gateway doesn't check client api keys yet. the readme says both." },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Knowledge graph                                                      */
/* ------------------------------------------------------------------ */

export type GroupId = "retrieval" | "agents" | "evaluation" | "infra" | "backend" | "other";

export const groups: { id: GroupId; label: string; color: string }[] = [
  { id: "retrieval", label: "retrieval", color: "#3f7cac" },
  { id: "agents", label: "agents", color: "#b5523b" },
  { id: "evaluation", label: "evaluation", color: "#5f7f3a" },
  { id: "infra", label: "llm infra", color: "#d4892a" },
  { id: "backend", label: "backend", color: "#1b2540" },
  { id: "other", label: "other", color: "#8a6f52" },
];

// Project ids used by the graph. "lemon" is the internship, not a repo.
export const graphProjects: { id: string; label: string; href: string }[] = [
  { id: "financial-rag", label: "filings rag", href: repo("financial-rag") },
  { id: "issue-triage-agent", label: "triage agent", href: repo("issue-triage-agent") },
  { id: "cartly-ai-support", label: "cartly", href: repo("cartly-ai-support") },
  { id: "llm-gateway-cost-control", label: "llm gateway", href: repo("llm-gateway-cost-control") },
  { id: "bolo-challan", label: "bolo challan", href: repo("bolo-challan") },
  { id: "CHESS-REVIEW", label: "tempo", href: repo("CHESS-REVIEW") },
  { id: "jewellery-try-on-mediapipe-", label: "try-on", href: repo("jewellery-try-on-mediapipe-") },
  { id: "lemon", label: "lemon (internship)", href: "#experience" },
];

export type Concept = { id: string; label: string; group: GroupId; projects: string[]; note: string };

export const concepts: Concept[] = [
  // retrieval
  { id: "embeddings", label: "embeddings", group: "retrieval", projects: ["financial-rag"], note: "labelled table rows look alike to embeddings: the structured parser dropped hit@5 from 34% to 16%, which is why keyword search came next." },
  { id: "bm25", label: "bm25", group: "retrieval", projects: ["financial-rag", "issue-triage-agent"], note: "dense search missed line items like \"inventories\". adding bm25 with rank fusion doubled hit@5, from 19% to 38%." },
  { id: "rrf", label: "rank fusion", group: "retrieval", projects: ["financial-rag"], note: "dense top 50 and bm25 top 50 are fused with reciprocal rank fusion. the hybrid run cut false refusals from 66% to 47%." },
  { id: "rerank", label: "cross-encoder reranking", group: "retrieval", projects: ["financial-rag"], note: "a tiny cpu cross-encoder rescoring the top 20 took hand accuracy from 28% to 50%, for about 1 s a question." },
  { id: "chunking", label: "chunking", group: "retrieval", projects: ["financial-rag"], note: "section chunks that never cross a 10-K item scored hit@5 19% against 34% for fixed chunks. kept, because bm25 needed the row labels." },
  { id: "qdrant", label: "qdrant", group: "retrieval", projects: ["financial-rag"], note: "local qdrant holds vectors for 3,211 chunks. the 17 mb index is committed, so the free demo starts without rebuilding." },
  // agents
  { id: "tools", label: "tool calling", group: "agents", projects: ["issue-triage-agent", "cartly-ai-support"], note: "the triage submit tool is checked in code: a duplicate must come from the agent's own search results, or the error goes back to the model." },
  { id: "loops", label: "agent loops", group: "agents", projects: ["issue-triage-agent", "cartly-ai-support"], note: "letting a 4B model write its own searches raised duplicate recall from 6% to 21%, but 13% of issues hit the call limit with no answer." },
  { id: "langgraph", label: "langgraph", group: "agents", projects: ["cartly-ai-support"], note: "cartly's drafting agent is a langgraph graph: an interrupt pauses it at a saved checkpoint until a person approves." },
  { id: "forced", label: "forced final answer", group: "agents", projects: ["issue-triage-agent"], note: "forcing the 8th call to answer, in a json schema with no tools, cut give-ups from 13% to 0 and lifted label F1 from 0.70 to 0.74." },
  { id: "guardrails", label: "guardrails in code", group: "agents", projects: ["issue-triage-agent", "cartly-ai-support"], note: "every fix that stuck in the triage agent was a few lines of code around the model: a checked tool, a forced answer, a rule." },
  { id: "approval", label: "human approval", group: "agents", projects: ["cartly-ai-support", "issue-triage-agent"], note: "cartly's agent can only suggest a refund. code checks it, a person approves, and the action runs exactly once." },
  { id: "memory", label: "agent memory", group: "agents", projects: ["cartly-ai-support"], note: "a customer note counts as fact only if it matches the records; anything else is stored as \"customer says: …\", so a customer can't talk the ai into believing them." },
  { id: "abstain", label: "ask instead of guess", group: "agents", projects: ["financial-rag", "bolo-challan", "issue-triage-agent"], note: "filings rag tracks correct and false refusals, because either one alone is easy to game. bolo challan asks \"grams or kilos?\" instead of guessing." },
  { id: "injection", label: "prompt-injection defence", group: "agents", projects: ["cartly-ai-support"], note: "the customer is fixed in code from the email address, so a prompt can't reach anyone else's records." },
  // evaluation
  { id: "holdout", label: "holdout splits", group: "evaluation", projects: ["financial-rag", "issue-triage-agent"], note: "filings rag's 23 held-out questions were scored once, after tuning stopped: 15 of 17 answerable right, all 6 unanswerable refused." },
  { id: "hit5", label: "hit@5 / mrr", group: "evaluation", projects: ["financial-rag"], note: "hit@5 went 34 → 16 → 19 → 38 → 50 → 50 → 59% across the dev runs, and 71% on the holdout. mrr 0.16 → 0.51." },
  { id: "judge", label: "llm-as-judge", group: "evaluation", projects: ["financial-rag"], note: "a local qwen3:8b judge, tightened until it passed no wrong answer of 63, still passes one wrong of 122 hand labels. a check, not the measure." },
  { id: "hand", label: "hand labels", group: "evaluation", projects: ["financial-rag", "llm-gateway-cost-control", "cartly-ai-support"], note: "the headline accuracy is the hand grade. the judge underestimates it: 59% by the judge against 88% by hand on the holdout." },
  { id: "f1", label: "macro-F1", group: "evaluation", projects: ["issue-triage-agent"], note: "label macro-F1 on 200 test issues: 0.73 for the final agent, 0.26 for always \"bug\", 0.65 for the fixed workflow." },
  { id: "intervals", label: "confidence intervals", group: "evaluation", projects: ["financial-rag", "issue-triage-agent"], note: "88% on 17 questions has a 95% interval of 66% to 97%, so it doesn't mean the system is 88% accurate." },
  { id: "baselines", label: "baselines & floors", group: "evaluation", projects: ["financial-rag", "issue-triage-agent"], note: "every triage system had to beat always \"bug\" (0.21 on dev), which also proved the harness end to end before any model calls." },
  { id: "paired", label: "paired comparisons", group: "evaluation", projects: ["issue-triage-agent", "financial-rag"], note: "a paired bootstrap showed the bugs-only rule's +0.017 gain was real, even though the two systems' own intervals overlapped." },
  { id: "leakage", label: "no looking ahead", group: "evaluation", projects: ["issue-triage-agent"], note: "triage tools are date-filtered so a system never sees later issues, and the test set is issues opened after the model was released." },
  // llm infra
  { id: "structured", label: "structured output", group: "infra", projects: ["issue-triage-agent", "financial-rag"], note: "the triage schema allows only the 5 candidate issue numbers or null, so the model can't invent an issue." },
  { id: "ollama", label: "local models (ollama)", group: "infra", projects: ["financial-rag", "issue-triage-agent", "llm-gateway-cost-control", "cartly-ai-support"], note: "the triage study ran a 4B model (qwen3.5:4b) on a laptop gpu for every issue, so the whole ladder cost $0." },
  { id: "groq", label: "groq", group: "infra", projects: ["financial-rag", "llm-gateway-cost-control", "cartly-ai-support"], note: "the live filings demo answers with gpt-oss-20b on groq's free plan, because a web host can't reach my gpu." },
  { id: "routing", label: "model routing", group: "infra", projects: ["llm-gateway-cost-control", "cartly-ai-support"], note: "a deterministic 7-rule classifier routes auto requests. the eval scores under-routing (quality risk) and over-routing (wasted cost) separately." },
  { id: "failover", label: "failover & breakers", group: "infra", projects: ["llm-gateway-cost-control", "cartly-ai-support"], note: "breakers open after 3 straight failures for 30 s, then let exactly one trial request through. a 429 with retry-after opens one at once." },
  { id: "callcache", label: "call caching", group: "infra", projects: ["issue-triage-agent"], note: "every model call is cached to disk, so a full dev run replays in 22 minutes instead of 7 hours." },
  { id: "cost", label: "cost tracking", group: "infra", projects: ["issue-triage-agent", "cartly-ai-support", "financial-rag", "llm-gateway-cost-control"], note: "the agent cost 5–10× the workflow: 5.1 calls and 14,000 input tokens an issue, against 1 call and 1,300." },
  { id: "pii", label: "pii redaction", group: "infra", projects: ["cartly-ai-support"], note: "cartly redacts customer data before any outside provider sees it and restores it after. the gateway gets the same in step 4." },
  // backend
  { id: "fastapi", label: "fastapi", group: "backend", projects: ["llm-gateway-cost-control"], note: "the gateway is a fastapi + httpx service with an openai-compatible api; the readme drives it with the official openai python sdk." },
  { id: "django", label: "django orm", group: "backend", projects: ["lemon", "jewellery-try-on-mediapipe-"], note: "at lemon: n+1 query bottlenecks fixed across 20+ report handlers." },
  { id: "postgres", label: "postgresql", group: "backend", projects: ["CHESS-REVIEW", "lemon"], note: "at lemon: python, django and postgresql for enterprise financial and audit workflows. tempo stores games in postgresql through prisma." },
  { id: "idempotency", label: "idempotency", group: "backend", projects: ["cartly-ai-support", "bolo-challan"], note: "cartly's approved actions run exactly once; in bolo challan, enter pressed twice or a double tap saves one challan." },
  { id: "docker", label: "docker", group: "backend", projects: ["cartly-ai-support", "CHESS-REVIEW"], note: "cartly starts with one docker compose command. api keys are read from .env when the containers start and are never built into the images." },
  { id: "ci", label: "ci", group: "backend", projects: ["CHESS-REVIEW", "bolo-challan"], note: "bolo challan's github actions workflow runs the tests, builds and publishes to github pages on every push. its 63 tests need no dependencies." },
  { id: "streamlit", label: "streamlit", group: "backend", projects: ["financial-rag", "issue-triage-agent"], note: "the triage review page shows every agent step and lets a person approve or correct it before anything is posted." },
  { id: "adrs", label: "decision records", group: "backend", projects: ["financial-rag", "llm-gateway-cost-control", "CHESS-REVIEW"], note: "filings rag and the gateway keep a docs/decisions.md with one entry per design decision; tempo has adrs 001–007." },
  // other
  { id: "mediapipe", label: "mediapipe", group: "other", projects: ["jewellery-try-on-mediapipe-"], note: "hand, pose and face landmarks place rings, necklaces and earrings, instead of fixed coordinates." },
  { id: "opencv", label: "opencv", group: "other", projects: ["jewellery-try-on-mediapipe-"], note: "opencv and pillow scale, rotate and composite the jewellery overlays from landmark geometry." },
  { id: "stockfish", label: "stockfish wasm", group: "other", projects: ["CHESS-REVIEW"], note: "stockfish 18 runs in the browser and streams raw evals to the server, which derives accuracy and 11 move classes." },
  { id: "speech", label: "speech recognition", group: "other", projects: ["bolo-challan"], note: "chrome's web speech api hears the order in gujarati and returns 3 guesses per utterance; the parser scores every pairing and keeps the one that leaves the least unexplained." },
  { id: "grammar", label: "grammar parsing", group: "other", projects: ["bolo-challan"], note: "gujarati quantities are parsed by a grammar, not a model: \"besan 2 kg + wheat 250 g, not besan 2.25 kg\"." },
];

// Meaningful links between concepts (on top of each concept's link to its group).
export const links: [string, string][] = [
  ["bm25", "rrf"], ["embeddings", "rrf"], ["rrf", "rerank"], ["embeddings", "qdrant"], ["chunking", "bm25"],
  ["rerank", "hit5"], ["hit5", "holdout"], ["judge", "hand"], ["hand", "holdout"], ["baselines", "holdout"],
  ["intervals", "paired"], ["holdout", "leakage"], ["f1", "baselines"],
  ["tools", "loops"], ["loops", "forced"], ["forced", "structured"], ["guardrails", "approval"], ["guardrails", "tools"],
  ["abstain", "guardrails"], ["abstain", "grammar"], ["injection", "guardrails"], ["langgraph", "approval"], ["langgraph", "loops"],
  ["memory", "injection"], ["idempotency", "approval"],
  ["routing", "failover"], ["routing", "cost"], ["groq", "routing"], ["ollama", "callcache"], ["callcache", "cost"],
  ["pii", "routing"], ["ollama", "routing"], ["fastapi", "routing"],
  ["django", "postgres"], ["streamlit", "approval"], ["mediapipe", "opencv"], ["ci", "adrs"], ["judge", "structured"],
  ["abstain", "holdout"], ["speech", "grammar"],
];
