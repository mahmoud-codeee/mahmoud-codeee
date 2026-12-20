// profile/generators/hero.mjs
// The hero banner for the "modern futuristic developer portfolio" system:
// a glowing glass-ringed portrait with orbiting tech-icon nodes, set against
// a deep-charcoal, dot-grid, dual-glow-orb backdrop, next to oversized
// gradient-accented display type.

import { svgShell, textLine, sharedDefs, atmosphericBackground, glassPanel, glowDot, escapeXml } from "../lib/svgkit.mjs";
import { getIcon } from "../lib/icons.mjs";

const WIDTH = 1280;
const HEIGHT = 600;
const PAD_X = 80;
const PHOTO_SIZE = 400;
const PHOTO_X = WIDTH - 96 - PHOTO_SIZE;
const PHOTO_Y = (HEIGHT - PHOTO_SIZE) / 2;

function orbitNode({ cx, cy, slug, anchorX, anchorY }) {
  const r = 34;
  const icon = getIcon(slug);
  const lx = cx + (anchorX > cx ? r : -r);
  const line = `<line x1="${lx}" y1="${cy}" x2="${anchorX}" y2="${anchorY}" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="3 6"/>`;
  const glow = `<circle cx="${cx}" cy="${cy}" r="${r + 10}" fill="#FFFFFF" opacity="0.06" filter="url(#glowSoft)"/>`;
  const badge = `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" fill-opacity="0.07"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1.5"/>
  `;
  let glyph = "";
  if (icon) {
    const scale = (r * 0.95) / 24;
    const tx = cx - 12 * scale;
    const ty = cy - 12 * scale;
    glyph = `<g transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="#FFFFFF"/></g>`;
  }
  return `${line}${glow}${badge}${glyph}`;
}

export default function hero({ config, theme, fontCss, fonts, avatar }) {
  const { identity } = config;
  const [firstName, ...rest] = identity.fullName.split(" ");
  const lastName = rest.join(" ");

  const ringPad = 8;
  const ringX = PHOTO_X - ringPad;
  const ringY = PHOTO_Y - ringPad;
  const ringSize = PHOTO_SIZE + ringPad * 2;
  const ringRadius = 48;
  const clipId = "heroClip";
  const tintId = "heroTint";
  const desatId = "heroDesat";

  let photo = "";
  if (avatar.available) {
    photo = `
      <rect x="${ringX - 14}" y="${ringY - 14}" width="${ringSize + 28}" height="${ringSize + 28}" rx="${ringRadius + 14}" fill="url(#accentGrad)" opacity="0.35" filter="url(#glowMed)"/>
      <rect x="${ringX}" y="${ringY}" width="${ringSize}" height="${ringSize}" rx="${ringRadius}" fill="url(#accentGrad)"/>
      <clipPath id="${clipId}"><rect x="${PHOTO_X}" y="${PHOTO_Y}" width="${PHOTO_SIZE}" height="${PHOTO_SIZE}" rx="${ringRadius - 8}"/></clipPath>
      <filter id="${desatId}"><feColorMatrix type="saturate" values="0.35"/></filter>
      <g clip-path="url(#${clipId})">
        <image href="${avatar.dataUri}" x="${PHOTO_X}" y="${PHOTO_Y}" width="${PHOTO_SIZE}" height="${PHOTO_SIZE}" preserveAspectRatio="xMidYMid slice" filter="url(#${desatId})"/>
        <rect x="${PHOTO_X}" y="${PHOTO_Y}" width="${PHOTO_SIZE}" height="${PHOTO_SIZE}" fill="url(#accentGrad)" opacity="0.22"/>
        <rect x="${PHOTO_X}" y="${PHOTO_Y}" width="${PHOTO_SIZE}" height="${PHOTO_SIZE}" fill="${theme.bg}" opacity="0.18"/>
      </g>
      <rect x="${PHOTO_X + 0.5}" y="${PHOTO_Y + 0.5}" width="${PHOTO_SIZE - 1}" height="${PHOTO_SIZE - 1}" rx="${ringRadius - 8}" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1"/>
      ${orbitNode({ cx: ringX - 10, cy: ringY + 70, slug: "react", anchorX: ringX + 20, anchorY: ringY + 70 })}
      ${orbitNode({ cx: ringX - 28, cy: ringY + ringSize - 60, slug: "typescript", anchorX: ringX + 10, anchorY: ringY + ringSize - 60 })}
      ${orbitNode({ cx: ringX + ringSize + 10, cy: ringY + 40, slug: "nextdotjs", anchorX: ringX + ringSize - 20, anchorY: ringY + 60 })}
    `;
  }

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
    ${photo}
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
