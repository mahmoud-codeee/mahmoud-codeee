// profile/generators/stack.mjs
// A glass-tile tech stack grid, grouped by category, in the futuristic
// system — real simple-icons brand logos (rendered in white, matching the
// hero's orbit nodes), never a fabricated logo.

import { svgShell, textLine, sharedDefs, atmosphericBackground, glassPanel, gradientDivider } from "../lib/svgkit.mjs";
import { getIcon } from "../lib/icons.mjs";

const WIDTH = 1280;
const PANEL_X = 32;
const PANEL_W = WIDTH - PANEL_X * 2;
const PAD_X = 64;
const TILE = 84;
const GAP = 28;

function categoryRow({ theme, fonts }, label, items, y) {
  const labelLine = textLine({ x: PAD_X, y, text: label.toUpperCase(), size: 13, weight: 700, fill: theme.textMuted, spacing: 2, font: fonts.mono });
  const tileTop = y + 26;

  const tiles = items
    .map((item, i) => {
      const x = PAD_X + i * (TILE + GAP);
      const icon = getIcon(item.slug);
      let glyph = "";
      if (icon) {
        const scale = (TILE * 0.42) / 24;
        const tx = x + TILE / 2 - 12 * scale;
        const ty = tileTop + TILE / 2 - 12 * scale;
        glyph = `<g transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="#FFFFFF"/></g>`;
      } else {
        glyph = textLine({ x: x + TILE / 2, y: tileTop + TILE / 2 + 9, text: item.name.slice(0, 1).toUpperCase(), size: 26, weight: 700, fill: theme.text, anchor: "middle", font: fonts.display });
      }
      const name = textLine({ x: x + TILE / 2, y: tileTop + TILE + 26, text: item.name, size: 13.5, weight: 500, fill: theme.textMuted, anchor: "middle", font: fonts.display });
      return `${glassPanel({ x, y: tileTop, w: TILE, h: TILE, rx: 20 })}${glyph}${name}`;
    })
    .join("");

  return { markup: labelLine + tiles, bottom: tileTop + TILE + 26 + 20 };
}

export default function stack({ config, theme, fontCss, fonts }) {
  const groups = [
    { label: "Languages", items: config.skills.languages },
    { label: "Frameworks & Libraries", items: config.skills.frameworks },
    { label: "Tools", items: config.skills.tools },
  ];

  let cursor = 182;
  const rows = [];
  for (const g of groups) {
    const { markup, bottom } = categoryRow({ theme, fonts }, g.label, g.items, cursor);
    rows.push(markup);
    cursor = bottom + 36;
  }

  const height = cursor + 24;

  const body = `
    ${atmosphericBackground({ width: WIDTH, height, theme })}
    ${glassPanel({ x: PANEL_X, y: 32, w: PANEL_W, h: height - 64, rx: 28 })}
    ${textLine({ x: PAD_X, y: 100, text: "TECH STACK", size: 15, weight: 700, fill: theme.blue, spacing: 2.5, font: fonts.mono })}
    ${gradientDivider({ x: PAD_X, y: 140, w: PANEL_W - (PAD_X - PANEL_X) * 2 })}
    ${rows.join("\n")}
  `;

  return svgShell({
    width: WIDTH,
    height,
    title: "Mahmoud's technology stack",
    bg: theme.bg,
    radius: 28,
    fontCss,
    defsExtra: sharedDefs(theme),
    body,
  });
}
