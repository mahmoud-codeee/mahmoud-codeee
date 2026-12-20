// profile/generators/hero.mjs
// The hero banner for the "modern futuristic developer portfolio" system.
// No portrait, by design: the right side is an abstract glowing geometric
// composition — concentric rotated "glass" squares around a glowing core,
// two orbit rings, and three tech-icon nodes tethered to the core — set
// against a deep-charcoal, dot-grid, dual-glow-orb backdrop, next to
// oversized gradient-accented display type.

import { svgShell, textLine, sharedDefs, atmosphericBackground, glassPanel, glowDot, escapeXml } from "../lib/svgkit.mjs";
import { getIcon } from "../lib/icons.mjs";

const WIDTH = 1280;
const HEIGHT = 600;
const PAD_X = 80;

// Center of the abstract visual, in the space a portrait used to occupy.
const VX = 980;
const VY = HEIGHT / 2;
const R_OUTER = 235;
const R_MID = 165;

function polar(cx, cy, r, angleDeg) {
  const a = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function orbitRing(r, opacity) {
  return `<circle cx="${VX}" cy="${VY}" r="${r}" fill="none" stroke="#FFFFFF" stroke-opacity="${opacity}" stroke-width="1" stroke-dasharray="2 8"/>`;
}

function diamond(size, fillOpacity, strokeOpacity) {
  const rx = size * 0.16;
  return `<rect x="${VX - size / 2}" y="${VY - size / 2}" width="${size}" height="${size}" rx="${rx}" transform="rotate(45 ${VX} ${VY})" fill="url(#accentGrad)" fill-opacity="${fillOpacity}" stroke="#FFFFFF" stroke-opacity="${strokeOpacity}" stroke-width="1"/>`;
}

function glowingCore() {
  return `
    <circle cx="${VX}" cy="${VY}" r="52" fill="url(#accentGrad)" opacity="0.55" filter="url(#glowMed)"/>
    <circle cx="${VX}" cy="${VY}" r="9" fill="#FFFFFF"/>
    <circle cx="${VX}" cy="${VY}" r="16" fill="none" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1"/>
  `;
}

function techNode({ slug, angle }) {
  const r = 34;
  const outer = polar(VX, VY, R_OUTER, angle);
  const inner = polar(VX, VY, R_MID, angle);
  const icon = getIcon(slug);

  const line = `<line x1="${inner.x.toFixed(1)}" y1="${inner.y.toFixed(1)}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="3 6"/>`;
  const glow = `<circle cx="${outer.x.toFixed(1)}" cy="${outer.y.toFixed(1)}" r="${r + 10}" fill="#FFFFFF" opacity="0.06" filter="url(#glowSoft)"/>`;
  const badge = `
    <circle cx="${outer.x.toFixed(1)}" cy="${outer.y.toFixed(1)}" r="${r}" fill="#FFFFFF" fill-opacity="0.07"/>
    <circle cx="${outer.x.toFixed(1)}" cy="${outer.y.toFixed(1)}" r="${r}" fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1.5"/>
  `;
  let glyph = "";
  if (icon) {
    const scale = (r * 0.95) / 24;
    const tx = outer.x - 12 * scale;
    const ty = outer.y - 12 * scale;
    glyph = `<g transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="#FFFFFF"/></g>`;
  }
  return `${line}${glow}${badge}${glyph}`;
}

function particle(angle, r, size, opacity) {
  const p = polar(VX, VY, r, angle);
  return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${size}" fill="#FFFFFF" fill-opacity="${opacity}"/>`;
}

function abstractVisual() {
  const nodes = [
    { slug: "react", angle: -100 },
    { slug: "typescript", angle: 20 },
    { slug: "nextdotjs", angle: 140 },
  ];
  const particles = [60, 95, 200, -40, -150]
    .map((angle, i) => particle(angle, i % 2 === 0 ? R_MID : R_OUTER, 2.5, 0.3))
    .join("");

  return `
    ${orbitRing(R_OUTER, 0.07)}
    ${orbitRing(R_MID, 0.09)}
    ${diamond(260, 0.06, 0.12)}
    ${diamond(190, 0.1, 0.18)}
    ${diamond(120, 0.18, 0.26)}
    ${particles}
    ${glowingCore()}
    ${nodes.map(techNode).join("")}
  `;
}

export default function hero({ config, theme, fontCss, fonts }) {
  const { identity } = config;
  const [firstName, ...rest] = identity.fullName.split(" ");
  const lastName = rest.join(" ");

  const eyebrowText = identity.role.toUpperCase();
  const eyebrowW = eyebrowText.length * 9.4 + 32;
  const eyebrow = `
    ${glassPanel({ x: PAD_X, y: 70, w: eyebrowW, h: 34, rx: 17 })}
    ${textLine({ x: PAD_X + 16, y: 92, text: eyebrowText, size: 13, weight: 700, fill: theme.blue, spacing: 2, font: fonts.mono })}
  `;

  const name = `
    ${textLine({ x: PAD_X, y: 248, text: firstName, size: 118, weight: 700, fill: theme.text, font: fonts.display })}
    ${lastName ? `<text x="${PAD_X}" y="368" font-size="118" font-weight="700" font-family="${escapeXml(fonts.display)}" fill="url(#accentGrad)">${escapeXml(lastName)}</text>` : ""}
  `;

  const roleY = lastName ? 418 : 300;
  const roleLine = textLine({ x: PAD_X, y: roleY, text: identity.roleSecondary, size: 25, weight: 500, fill: theme.textMuted, font: fonts.display });

  const locationY = roleY + 44;
  const locationLine = `
    ${glowDot({ cx: PAD_X + 5, cy: locationY - 6, r: 4.5, color: theme.blue })}
    ${textLine({ x: PAD_X + 20, y: locationY, text: identity.location, size: 18, weight: 500, fill: theme.textMuted, font: fonts.display })}
  `;

  const badgeY = locationY + 36;
  const badgeText = "OPEN TO WORK";
  const badgeW = badgeText.length * 9.6 + 56;
  const statusBadge = `
    ${glassPanel({ x: PAD_X, y: badgeY, w: badgeW, h: 42, rx: 21 })}
    ${glowDot({ cx: PAD_X + 26, cy: badgeY + 21, r: 4.5, color: theme.violet })}
    ${textLine({ x: PAD_X + 42, y: badgeY + 26, text: badgeText, size: 13, weight: 700, fill: theme.text, spacing: 1.5, font: fonts.mono })}
  `;

  const defsExtra = sharedDefs(theme) + `<filter id="glowMed" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="26"/></filter>`;

  const body = `
    ${atmosphericBackground({ width: WIDTH, height: HEIGHT, theme })}
    ${eyebrow}
    ${name}
    ${roleLine}
    ${locationLine}
    ${statusBadge}
    ${abstractVisual()}
    <rect x="0.5" y="0.5" width="${WIDTH - 1}" height="${HEIGHT - 1}" rx="28" fill="none" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: `${identity.fullName} — ${identity.role}, ${identity.location}`,
    bg: theme.bg,
    radius: 28,
    fontCss,
    defsExtra,
    body,
  });
}
