// profile/generators/contact.mjs
// The closing glass CTA banner — the futuristic system's sign-off. The
// actual clickable links are separate small badges (see links.mjs) since a
// single <img> in a README can only carry one href.

import { svgShell, textLine, sharedDefs, atmosphericBackground, glassPanel, glowDot, escapeXml } from "../lib/svgkit.mjs";

const WIDTH = 1280;
const HEIGHT = 300;
const PANEL_X = 32;
const PANEL_W = WIDTH - PANEL_X * 2;

export default function contact({ config, theme, fontCss, fonts }) {
  const { identity } = config;

  const headline = "Open to new opportunities";
  const sub = `${identity.role} · ${identity.location} · reach out any time`;

  const badgeText = identity.email;
  // Space Mono's own glyph advance plus the badge's letter-spacing adds up
  // to a bit more than a flat per-character guess accounted for — widen the
  // multiplier and give extra right-hand breathing room so a long email
  // address never runs past the pill's rounded edge.
  const badgeW = 42 + badgeText.length * 9.6 + 28;
  const badgeX = (WIDTH - badgeW) / 2;

  const body = `
    ${atmosphericBackground({ width: WIDTH, height: HEIGHT, theme })}
    ${glassPanel({ x: PANEL_X, y: 32, w: PANEL_W, h: HEIGHT - 64, rx: 28 })}
    <text x="${WIDTH / 2}" y="138" font-size="46" font-weight="700" font-family="${fonts.display}" fill="url(#accentGrad)" text-anchor="middle">${escapeXml(headline)}</text>
    ${textLine({ x: WIDTH / 2, y: 176, text: sub, size: 18, weight: 500, fill: theme.textMuted, anchor: "middle", font: fonts.display })}
    ${glassPanel({ x: badgeX, y: 208, w: badgeW, h: 44, rx: 22 })}
    ${glowDot({ cx: badgeX + 26, cy: 230, r: 4.5, color: theme.blue })}
    ${textLine({ x: badgeX + 42, y: 236, text: badgeText, size: 14, weight: 700, fill: theme.text, spacing: 0.5, font: fonts.mono })}
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: "Open to new Front-End Developer opportunities",
    bg: theme.bg,
    radius: 28,
    fontCss,
    defsExtra: sharedDefs(theme),
    body,
  });
}
