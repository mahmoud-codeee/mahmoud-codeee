// profile/generators/languages.mjs
// Card 5: a 10x10 "contribution square" grid where each of the 100
// squares represents one percentage point of real language bytes across
// Mahmoud's non-fork repositories (GitHub GraphQL `languages`, or the
// REST /languages endpoint when running without a token).

import { svgShell, rectSquare, textLine, staggerDelays, fromCenter } from "../lib/svgkit.mjs";
import { languageColor } from "../lib/langColors.mjs";

const WIDTH = 1280;
const DUR = 10;
const GRID = 10;
const CELL = 24;
const GAP = 4;
const GRID_PX = GRID * CELL + (GRID - 1) * GAP;
const GRID_X = 70;
const GRID_Y = 56; // clear of the header title at y=34
const HEIGHT = GRID_Y + GRID_PX + 30;

// Largest-remainder apportionment so the 100 squares sum exactly to 100
// while staying proportional to each language's real share.
function allocateSquares(languages) {
  const top = languages.slice(0, 8);
  const otherPct = languages.slice(8).reduce((s, l) => s + l.pct, 0);
  const buckets = otherPct > 0 ? [...top, { name: "Other", pct: otherPct, color: "#8a8a8a" }] : top;

  const raw = buckets.map((l) => (l.pct / 100) * 100);
  const floors = raw.map(Math.floor);
  let remaining = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < remaining; k++) floors[order[k % order.length].i]++;

  return buckets.map((l, i) => ({ ...l, squares: floors[i] }));
}

export default function languages({ config, theme, fontFamily, fontCss, data }) {
  const langs = data.languages?.length ? data.languages : [{ name: "—", pct: 100, color: theme.textMuted }];
  const buckets = allocateSquares(langs);

  const flat = [];
  for (const b of buckets) for (let k = 0; k < b.squares; k++) flat.push(languageColor(b.name, b.color) ?? theme.red);
  while (flat.length < 100) flat.push(theme.grid);

  const order = fromCenter(GRID, GRID);
  const delays = staggerDelays(100, { dur: DUR, buildFrac: 0.55, order: () => order });

  const squares = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const i = y * GRID + x;
      squares.push(
        rectSquare({
          x: GRID_X + x * (CELL + GAP),
          y: GRID_Y + y * (CELL + GAP),
          size: CELL,
          rx: 5,
          fill: flat[i],
          delay: delays[i],
        })
      );
    }
  }

  const legendX = GRID_X + GRID_PX + 70;
  const legendDelays = staggerDelays(buckets.length, { dur: DUR, buildFrac: 0.5 });
  const legend = buckets
    .map((b, i) => {
      const y = GRID_Y + 10 + i * 30;
      const delay = legendDelays[i];
      const color = languageColor(b.name, b.color) ?? theme.red;
      return `
        <g class="ln" style="animation-delay:${delay.toFixed(3)}s">
          ${rectSquare({ x: legendX, y: y - 14, size: 14, rx: 4, fill: color, delay })}
          ${textLine({ x: legendX + 22, y: y - 2, text: b.name, size: 14.5, weight: 400, fill: theme.text })}
          ${textLine({ x: legendX + 320, y: y - 2, text: `${b.pct.toFixed(1)}%`, size: 13.5, weight: 400, fill: theme.textMuted, anchor: "end" })}
        </g>`;
    })
    .join("");

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="20" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    ${textLine({ x: GRID_X, y: 34, text: "languages --by-bytes", size: 15, weight: 700, fill: theme.red })}
    ${squares}
    ${legend}
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: "Mahmoud's language breakdown",
    bg: theme.bg,
    fontCss,
    fontFamily,
    dur: DUR,
    body,
  });
}
