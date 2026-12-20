// A pixel agent drawn in a 160 × 110 grid. Numbered markers match the list under it in the note.

const C = {
  ink: "#1c2431",
  soft: "#4b5465",
  light: "#fbf8ef",
  river: "#3f7cac",
  sky: "#9cc3e0",
  brick: "#b5523b",
  autumn: "#e39b3b",
  ivy: "#5f7f3a",
  ground: "#ddd4ba",
  groundTop: "#c4b998",
};

const BRAIN = [
  "...####..####...",
  "..#....##....#..",
  ".#..##..#.##..#.",
  ".#.#..#.#...#.#.",
  ".#....#.#.##..#.",
  ".#.##...#....##.",
  "..#..#..#.##.#..",
  "..#.....#....#..",
  "...#####.####...",
];

const HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];

function Sprite({ rows, x, y, fill }: { rows: string[]; x: number; y: number; fill: string }) {
  const rects: { x: number; y: number; w: number }[] = [];
  rows.forEach((row, ry) => {
    let start = -1;
    for (let rx = 0; rx <= row.length; rx++) {
      const on = rx < row.length && row[rx] === "#";
      if (on && start < 0) start = rx;
      if (!on && start >= 0) {
        rects.push({ x: x + start, y: y + ry, w: rx - start });
        start = -1;
      }
    }
  });
  return (
    <g fill={fill}>
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} />
      ))}
    </g>
  );
}

/** A box with a 1px ink outline. */
function Box({ x, y, w, h, fill = C.light }: { x: number; y: number; w: number; h: number; fill?: string }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={C.ink} />
      <rect x={x + 1} y={y + 1} width={w - 2} height={h - 2} fill={fill} />
    </>
  );
}

function Marker({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width={9} height={9} fill={C.ink} />
      <text x={x + 4.5} y={y + 7} textAnchor="middle" className="fig-num">
        {n}
      </text>
    </g>
  );
}

export function AgentAnatomy({ markers = true }: { markers?: boolean }) {
  return (
    <svg
      className="fig-svg"
      viewBox="0 0 160 110"
      shapeRendering="crispEdges"
      role="img"
      aria-label="a pixel robot standing on the ground. its screen shows a brain (the model), its chest has a heart (the instructions), one hand holds a wrench (the tools), a thought bubble floats above it (memory and context), and a document and a second small robot stand beside it (the environment)."
    >
      {/* environment: ground, a document, another agent */}
      <rect x={0} y={95} width={160} height={15} fill={C.ground} />
      <rect x={0} y={95} width={160} height={1} fill={C.groundTop} />
      {[8, 23, 61, 97, 118, 151].map((gx, i) => (
        <rect key={gx} x={gx} y={99 + (i % 3) * 3} width={2} height={1} fill={C.groundTop} />
      ))}

      <Box x={12} y={62} w={22} h={33} />
      <rect x={16} y={66} width={10} height={2} fill={C.brick} />
      {[14, 12, 14, 9, 13, 11].map((w, i) => (
        <rect key={i} x={16} y={71 + i * 4} width={w} height={1} fill={C.soft} />
      ))}

      <rect x={131} y={66} width={2} height={3} fill={C.ink} />
      <Box x={124} y={69} w={16} h={12} fill={C.river} />
      <rect x={128} y={73} width={2} height={2} fill={C.sky} />
      <rect x={134} y={73} width={2} height={2} fill={C.sky} />
      <rect x={130} y={81} width={4} height={1} fill={C.ink} />
      <Box x={126} y={82} w={12} h={9} />
      <rect x={128} y={91} width={2} height={4} fill={C.ink} />
      <rect x={134} y={91} width={2} height={4} fill={C.ink} />

      {/* memory and context: a thought bubble */}
      <rect x={98} y={29} width={2} height={2} fill={C.ink} />
      <rect x={101} y={24} width={3} height={3} fill={C.ink} />
      <rect x={105} y={4} width={46} height={18} fill={C.ink} />
      <rect x={104} y={5} width={48} height={16} fill={C.ink} />
      <rect x={106} y={5} width={44} height={16} fill={C.light} />
      <rect x={105} y={6} width={46} height={14} fill={C.light} />
      <rect x={109} y={8} width={26} height={2} fill={C.soft} />
      <rect x={109} y={12} width={32} height={2} fill={C.soft} />
      <rect x={109} y={16} width={18} height={2} fill={C.soft} />
      <rect x={142} y={8} width={5} height={5} fill={C.ivy} />

      {/* the agent */}
      <rect x={78} y={20} width={4} height={4} fill={C.autumn} />
      <rect x={79} y={24} width={2} height={8} fill={C.ink} />
      <Box x={64} y={32} w={32} h={22} />
      <rect x={67} y={35} width={26} height={16} fill={C.ink} />
      <rect x={68} y={36} width={24} height={14} fill={C.river} />
      <Sprite rows={BRAIN} x={72} y={38} fill={C.sky} />
      <rect x={76} y={54} width={8} height={3} fill={C.ink} />
      <Box x={66} y={57} w={28} h={26} />
      <Sprite rows={HEART} x={77} y={62} fill={C.brick} />

      {/* left arm and the wrench */}
      <rect x={54} y={61} width={12} height={4} fill={C.ink} />
      <rect x={48} y={50} width={3} height={24} fill={C.autumn} />
      <rect x={45} y={44} width={9} height={6} fill={C.autumn} />
      <rect x={48} y={44} width={3} height={3} fill={C.light} />
      <rect x={46} y={59} width={8} height={8} fill={C.ink} />
      {/* right arm, reaching out */}
      <rect x={94} y={61} width={12} height={4} fill={C.ink} />
      <rect x={106} y={59} width={7} height={8} fill={C.ink} />

      <rect x={70} y={83} width={6} height={9} fill={C.ink} />
      <rect x={84} y={83} width={6} height={9} fill={C.ink} />
      <rect x={68} y={92} width={9} height={3} fill={C.ink} />
      <rect x={83} y={92} width={9} height={3} fill={C.ink} />

      {markers ? (
        <g aria-hidden="true">
          <Marker n={1} x={54} y={34} />
          <Marker n={2} x={96} y={69} />
          <Marker n={3} x={35} y={41} />
          <Marker n={4} x={92} y={6} />
          <Marker n={5} x={46} y={98} />
        </g>
      ) : null}
    </svg>
  );
}

export const FIGURES: Record<string, (p: { markers?: boolean }) => React.ReactNode> = {
  anatomy: AgentAnatomy,
};
