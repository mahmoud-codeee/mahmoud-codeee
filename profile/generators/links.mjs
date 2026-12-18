// profile/generators/links.mjs
// Card 8: GitHub + LinkedIn buttons (plus portfolio & email, since the
// links already exist and are verified). Same one-SVG-per-link approach
// as projects.mjs, for the same reason — an <img> in a README can only
// point at one href, so each button is rendered standalone and README.md
// wraps each in its own markdown link.

import { svgShell, rectSquare, textLine, staggerDelays, escapeXml } from "../lib/svgkit.mjs";
import { getIcon } from "../lib/icons.mjs";

const WIDTH = 280;
const HEIGHT = 68;
const DUR = 7;

export const LINK_BUTTONS = [
  { key: "github", label: "GitHub", glyphSlug: "github" },
  // simple-icons does not ship a LinkedIn mark (removed over brand-guideline
  // enforcement), so this falls back to a plain "in" monogram rather than
  // fabricating a logo.
  { key: "linkedin", label: "LinkedIn", glyphSlug: null, glyphText: "in" },
  { key: "portfolio", label: "Portfolio", glyphSlug: null, glyphText: "↗" },
  { key: "email", label: "Email", glyphSlug: null, glyphText: "@" },
];

export function renderLinkButton({ button, theme, fontFamily, fontCss }) {
  const delays = staggerDelays(2, { dur: DUR, buildFrac: 0.4 });
  const icon = getIcon(button.glyphSlug);

  let glyph;
  if (icon) {
    const scale = 21 / 24;
    glyph = `<g class="ln" style="animation-delay:${delays[0].toFixed(3)}s" transform="translate(25,23) scale(${scale})"><path d="${icon.path}" fill="${theme.text}"/></g>`;
  } else {
    glyph = textLine({ x: 36, y: 42, text: button.glyphText, size: 21, weight: 700, fill: theme.red, anchor: "middle", delay: delays[0] });
  }

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="16" fill="${theme.bgRaised}" stroke="${theme.grid}"/>
    ${rectSquare({ x: 15, y: 13, size: 42, rx: 10, fill: theme.bg, delay: delays[0] })}
    ${glyph}
    ${textLine({ x: 70, y: 40, text: button.label, size: 18, weight: 700, fill: theme.text, delay: delays[1] })}
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: `${button.label} link`,
    bg: "none",
    radius: 16,
    fontCss,
    fontFamily,
    dur: DUR,
    body,
  });
}

export const LINK_BUTTON_SIZE = { width: WIDTH, height: HEIGHT };
