// Four stations in a row: find, reason, check, measure. Numbered markers match the list under it.
import { Sprite } from "./AgentAnatomy";

const C = {
  ink: "#1c2431",
  soft: "#4b5465",
  light: "#fbf8ef",
  river: "#3f7cac",
  sky: "#9cc3e0",
  brick: "#b5523b",
  autumn: "#e39b3b",
  ivy: "#5f7f3a",
};

const RING = [
  "...#####.....",
  ".##.....##...",
  ".#.......#...",
  "#.........#..",
  "#.........#..",
  "#.........#..",
  "#.........#..",
  "#.........#..",
  ".#.......#...",
  ".##.....###..",
  "...#####.###.",
  "..........###",
  "...........##",
];
const LENS = [
  ".............",
  "...#####.....",
  "..#######....",
  ".#########...",
  ".#########...",
  ".#########...",
  ".#########...",
  ".#########...",
  "..#######....",
  "...#####.....",
];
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
const CHECK = [
  "...........##",
  "..........###",
  ".........###.",
  "##......###..",
  "###....###...",
  ".###..###....",
  "..######.....",
  "...####......",
  "....##.......",
];

const W = 30;
const TOP = 10;
const XS = [4, 45, 86, 127];
const COLORS = [C.river, C.brick, C.autumn, C.ivy];

function Station({ x, color, children }: { x: number; color: string; children: React.ReactNode }) {
  return (
    <g>
      <rect x={x} y={TOP} width={W} height={W} fill={C.ink} />
      <rect x={x + 1} y={TOP + 1} width={W - 2} height={W - 2} fill={C.light} />
      <rect x={x + 1} y={TOP + 1} width={W - 2} height={4} fill={color} />
      {children}
    </g>
  );
}

function Arrow({ from, to }: { from: number; to: number }) {
  const y = TOP + 15;
  return (
    <g fill={C.ink}>
      <rect x={from} y={y - 1} width={to - from - 3} height={2} />
      <rect x={to - 3} y={y - 3} width={1} height={6} />
      <rect x={to - 2} y={y - 2} width={1} height={4} />
      <rect x={to - 1} y={y - 1} width={1} height={2} />
    </g>
  );
}

export function FourQuestions({ markers = true }: { markers?: boolean }) {
  const [a, b, c, d] = XS;
  return (
    <svg
      className="fig-svg"
      viewBox="0 0 160 56"
      shapeRendering="crispEdges"
      role="img"
      aria-label="four stations in a row, joined by arrows: a magnifying glass (find), a brain on a screen (reason), a check mark (check), and a rising bar chart (measure)."
    >
      {XS.slice(0, 3).map((x, i) => (
        <Arrow key={x} from={x + W + 2} to={XS[i + 1] - 2} />
      ))}

      <Station x={a} color={COLORS[0]}>
        <Sprite rows={LENS} x={a + 9} y={TOP + 9} fill={C.sky} />
        <rect x={a + 12} y={TOP + 12} width={2} height={2} fill={C.light} />
        <Sprite rows={RING} x={a + 9} y={TOP + 9} fill={C.ink} />
      </Station>

      <Station x={b} color={COLORS[1]}>
        <rect x={b + 5} y={TOP + 9} width={20} height={14} fill={C.ink} />
        <rect x={b + 6} y={TOP + 10} width={18} height={12} fill={C.river} />
        <Sprite rows={BRAIN} x={b + 7} y={TOP + 11} fill={C.sky} />
        <rect x={b + 13} y={TOP + 23} width={4} height={2} fill={C.ink} />
        <rect x={b + 10} y={TOP + 25} width={10} height={1} fill={C.ink} />
      </Station>

      <Station x={c} color={COLORS[2]}>
        <Sprite rows={CHECK} x={c + 9} y={TOP + 12} fill={C.ink} />
      </Station>

      <Station x={d} color={COLORS[3]}>
        <rect x={d + 7} y={TOP + 19} width={4} height={6} fill={C.soft} />
        <rect x={d + 13} y={TOP + 15} width={4} height={10} fill={C.soft} />
        <rect x={d + 19} y={TOP + 10} width={4} height={15} fill={C.ivy} />
        <rect x={d + 5} y={TOP + 25} width={20} height={1} fill={C.ink} />
      </Station>

      {markers ? (
        <g aria-hidden="true">
          {XS.map((x, i) => (
            <g key={x}>
              <rect x={x + 11} y={TOP + W + 5} width={9} height={9} fill={C.ink} />
              <text x={x + 15.5} y={TOP + W + 12} textAnchor="middle" className="fig-num">
                {i + 1}
              </text>
            </g>
          ))}
        </g>
      ) : null}
    </svg>
  );
}
