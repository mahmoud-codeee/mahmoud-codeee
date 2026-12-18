// profile/generators/stack.mjs
// Card 3: animated technology tiles — one square per skill in
// profile/config.json, rendered with its real simple-icons brand logo
// (monogram fallback for the handful of tools with no simple-icons entry,
// e.g. Yup).

import { svgShell, rectSquare, textLine, staggerDelays, rowMajor, iconFillFor } from "../lib/svgkit.mjs";
import { getIcon } from "../lib/icons.mjs";

const WIDTH = 1280;
const DUR = 9;
const COLS = 8;
const CELL_W = 148;
const CELL_H = 118;
const TILE = 56;
const TOP = 78;
const LEFT = (WIDTH - COLS * CELL_W) / 2;

export default function stack({ config, theme, fontFamily, fontCss }) {
  const items = [
    ...config.skills.languages,
    ...config.skills.frameworks,
    ...config.skills.tools,
  ];
  const rows = Math.ceil(items.length / COLS);
  const delays = staggerDelays(items.length, { dur: DUR, buildFrac: 0.5, order: rowMajor });

  const tiles = items
    .map((item, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const cx = LEFT + col * CELL_W + CELL_W / 2;
      const cy = TOP + row * CELL_H;
      const icon = getIcon(item.slug);
      const delay = delays[i];

      const tileBg = rectSquare({
        x: cx - TILE / 2,
        y: cy,
        size: TILE,
        rx: 14,
        fill: theme.bgRaised,
        delay,
      });

      let glyph;
      if (icon) {
        const scale = (TILE * 0.52) / 24; // simple-icons paths are drawn on a 24x24 grid
        const tx = cx - 12 * scale;
        const ty = cy + TILE / 2 - 12 * scale;
        const fill = iconFillFor(icon.hex, theme.bgRaised, theme.text);
        glyph = `<g class="ln" style="animation-delay:${delay.toFixed(3)}s" transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="${fill}"/></g>`;
      } else {
        glyph = textLine({
          x: cx,
          y: cy + TILE / 2 + 8,
          text: item.name.slice(0, 1).toUpperCase(),
          size: 26,
          weight: 700,
          fill: theme.red,
          anchor: "middle",
          delay,
        });
      }

      const label = textLine({
        x: cx,
        y: cy + TILE + 22,
        text: item.name,
        size: 12.5,
        weight: 400,
        fill: theme.textMuted,
        anchor: "middle",
        delay,
      });

      return `${tileBg}${glyph}${label}`;
    })
    .join("");

  const height = TOP + rows * CELL_H + 30;

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${height - 2}" rx="20" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    ${textLine({ x: 48, y: 46, text: "stack --installed", size: 17, weight: 700, fill: theme.red })}
    ${textLine({ x: 48 + "stack --installed".length * 10.6, y: 46, text: `(${items.length} technologies)`, size: 13, weight: 400, fill: theme.textMuted })}
    ${tiles}
  `;

  return svgShell({
    width: WIDTH,
    height,
    title: "Mahmoud's technology stack",
    bg: theme.bg,
    fontCss,
    fontFamily,
    dur: DUR,
    body,
  });
}
