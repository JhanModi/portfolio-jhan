// Pixel icons drawn from tiny bitmaps, so they match the pixel type.

const MAPS = {
  right: ["...#...", "....#..", ".....#.", "#######", ".....#.", "....#..", "...#..."],
  down: ["...#...", "...#...", "...#...", "#..#..#", ".#.#.#.", "..###..", "...#..."],
  up: ["...#...", "..###..", ".#.#.#.", "#..#..#", "...#...", "...#...", "...#..."],
  upRight: ["..#####", ".....##", "....#.#", "...#..#", "..#....", ".#.....", "#......"],
  github: [
    ".#.....#.",
    ".##...##.",
    ".#######.",
    "#########",
    "##.###.##",
    "#########",
    ".#######.",
    "..#...#..",
    "..#...#..",
  ],
  linkedin: [
    "#########",
    "#.#######",
    "#########",
    "#.#.#..##",
    "#.#..#.##",
    "#.#.##.##",
    "#.#.##.##",
    "#########",
  ],
  mail: ["#########", "##.....##", "#.#...#.#", "#..#.#..#", "#...#...#", "#.......#", "#########"],
  copy: ["..######", "..#....#", "###....#", "#.#....#", "#.######", "#....#..", "######.."],
  check: [".......#", "......##", "#....##.", "##..##..", ".####...", "..##...."],
  menu: ["#######", ".......", ".......", "#######", ".......", ".......", "#######"],
  close: ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#"],
  file: ["#####..", "#...##.", "#....##", "#.....#", "#.....#", "#.....#", "#######"],
  // a tiny brownstone with a lit window, used as the logo
  home: [
    "...##...",
    "..####..",
    ".######.",
    "########",
    "#.##.###",
    "########",
    "#.##..##",
    "####..##",
  ],
} as const;

export type IconName = keyof typeof MAPS;

export function Icon({ name, className, title }: { name: IconName; className?: string; title?: string }) {
  const rows = MAPS[name];
  const h = rows.length;
  const w = rows[0].length;
  const rects: { x: number; y: number; w: number }[] = [];
  rows.forEach((row, y) => {
    let start = -1;
    for (let x = 0; x <= row.length; x++) {
      const on = x < row.length && row[x] === "#";
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        rects.push({ x: start, y, w: x - start });
        start = -1;
      }
    }
  });
  return (
    <svg
      className={`icon ${className ?? ""}`}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} />
      ))}
    </svg>
  );
}
