// profile/generators/header.mjs
// Card 1: 1280x420 header. Left side rebuilds the 40x40-square portrait
// (or the "M" placeholder — see profile/lib/avatar.mjs). Right side types
// out MAHMOUD, role, and location as the squares finish building.

import { svgShell, rectSquare, textLine, glowFilter, staggerDelays, fromCenter, rgbToHex, escapeXml } from "../lib/svgkit.mjs";

const WIDTH = 1280;
const HEIGHT = 420;
const DUR = 11;
const GRID = 40;
const CELL = 9;
const GRID_PX = GRID * CELL; // 360
const GRID_X = 48;
const GRID_Y = (HEIGHT - GRID_PX) / 2;

export default function header({ config, theme, fontFamily, fontCss, avatar }) {
  const { identity } = config;

  const delays = staggerDelays(GRID * GRID, { dur: DUR, buildFrac: 0.42, order: () => fromCenter(GRID, GRID) });
  const squares = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const cell = avatar.pixels[y][x];
      if (!cell) continue;
      const i = y * GRID + x;
      squares.push(
        rectSquare({
          x: GRID_X + x * CELL,
          y: GRID_Y + y * CELL,
          size: CELL - 1,
          rx: 1.5,
          fill: rgbToHex(cell),
          delay: delays[i],
        })
      );
    }
  }

  const frameId = "hdrFrame";
  const glowId = "hdrGlow";

  const colX = GRID_X + GRID_PX + 72;
  const nameLetters = "MAHMOUD".split("");
  const letterDelays = staggerDelays(nameLetters.length, { dur: DUR, buildFrac: 0.3 });
  const nameSvg = nameLetters
    .map((ch, i) =>
      textLine({
        x: colX + i * 50,
        y: 178,
        text: ch,
        size: 68,
        weight: 700,
        fill: theme.red,
        delay: letterDelays[i],
        anchor: "start",
        spacing: 2,
      })
    )
    .join("");

  const dividerCount = 14;
  const dividerDelays = staggerDelays(dividerCount, { dur: DUR, buildFrac: 0.3 });
  const dividerSquares = Array.from({ length: dividerCount }, (_, i) =>
    rectSquare({ x: colX + i * 16, y: 210, size: 10, rx: 2, fill: i % 3 === 0 ? theme.red : theme.burgundyLight, delay: dividerDelays[i] })
  ).join("");

  const role = `${identity.role} · ${identity.roleSecondary}`;
  const location = identity.location;

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="20" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    <g filter="url(#${glowId})">${squares}</g>
    <rect x="${GRID_X - 6}" y="${GRID_Y - 6}" width="${GRID_PX + 12}" height="${GRID_PX + 12}" rx="14" fill="none" stroke="${theme.burgundyLight}" stroke-width="1.5" opacity="0.5"/>
    ${nameSvg}
    ${dividerSquares}
    ${textLine({ x: colX, y: 252, text: role, size: 21, weight: 400, fill: theme.textMuted })}
    <g class="ln" style="animation-delay:${(DUR * 0.32).toFixed(2)}s">
      <rect x="${colX}" y="276" width="11" height="11" rx="3" fill="${theme.red}" opacity="0.85"/>
      <text x="${colX + 20}" y="286" font-size="18" fill="${theme.textMuted}">${escapeXml(location)}</text>
    </g>
    <g class="ln" style="animation-delay:${(DUR * 0.55).toFixed(2)}s">
      <text x="${colX}" y="352" font-size="17" fill="${theme.textMuted}">
        <tspan fill="${theme.red}">$</tspan> whoami <tspan class="cursor" fill="${theme.red}">_</tspan>
      </text>
    </g>
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: `${identity.fullName} — ${identity.role}`,
    bg: theme.bg,
    fontCss,
    fontFamily,
    dur: DUR,
    defsExtra: glowFilter(glowId, theme.red, 2.2),
    body,
  });
}
