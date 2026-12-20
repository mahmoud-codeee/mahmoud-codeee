// profile/generators/links.mjs
// Small glass link badges — the clickable stand-in for "social links" in
// the hero, since a single <img> in a README can only carry one href, so
// each link is its own small image wrapped in its own markdown link.

import { svgShell, textLine, sharedDefs, glassPanel } from "../lib/svgkit.mjs";
import { getIcon } from "../lib/icons.mjs";

const WIDTH = 240;
const HEIGHT = 64;

export const LINK_BUTTONS = [
  { key: "github", label: "GitHub", slug: "github" },
  { key: "linkedin", label: "LinkedIn", slug: "linkedin", fallbackGlyph: "in" },
  { key: "portfolio", label: "Portfolio", slug: "googlechrome" },
  { key: "email", label: "Email", slug: "gmail" },
];

export function renderLinkButton({ button, theme, fontCss, fonts }) {
  const icon = getIcon(button.slug);
  const badgeSize = 40;
  const badgeY = (HEIGHT - badgeSize) / 2;
  const badgeX = 12;

  let glyph = "";
  if (icon) {
    const scale = (badgeSize * 0.5) / 24;
    const tx = badgeX + badgeSize / 2 - 12 * scale;
    const ty = badgeY + badgeSize / 2 - 12 * scale;
    glyph = `<g transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="#FFFFFF"/></g>`;
  } else if (button.fallbackGlyph) {
    // simple-icons ships no LinkedIn mark (removed over brand-guideline
    // enforcement) — fall back to a plain monogram rather than a blank badge.
    glyph = textLine({ x: badgeX + badgeSize / 2, y: badgeY + badgeSize / 2 + 6, text: button.fallbackGlyph, size: 17, weight: 700, fill: "#FFFFFF", anchor: "middle", font: fonts.display });
  }

  const body = `
    ${glassPanel({ x: 1, y: 1, w: WIDTH - 2, h: HEIGHT - 2, rx: 18 })}
    <circle cx="${badgeX + badgeSize / 2}" cy="${badgeY + badgeSize / 2}" r="${badgeSize / 2}" fill="url(#accentGrad)" opacity="0.85"/>
    ${glyph}
    ${textLine({ x: badgeX + badgeSize + 16, y: HEIGHT / 2 + 6, text: button.label, size: 16, weight: 700, fill: theme.text, font: fonts.display })}
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: `${button.label} link`,
    bg: theme.bg,
    radius: 18,
    fontCss,
    defsExtra: sharedDefs(theme),
    body,
  });
}
