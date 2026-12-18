// profile/generators/header.mjs
// Card 1: 1280x420 header. Left side shows the real photo (profile/avatar.jpg)
// naturally — full quality, no pixelation — inside a rounded frame with a
// few small accent squares as a nod to the rest of the profile's "squares"
// motif. Right side types out MAHMOUD, role, and location.

import { svgShell, rectSquare, textLine, glowFilter, staggerDelays, escapeXml } from "../lib/svgkit.mjs";

const WIDTH = 1280;
const HEIGHT = 420;
const DUR = 11;
const FRAME_SIZE = 360;
const FRAME_X = 48;
const FRAME_Y = (HEIGHT - FRAME_SIZE) / 2;

function photoFrame({ avatar, theme, clipId, glowId }) {
  const corner = 16; // accent square size at each frame corner
  const inset = 10;
  const corners = [
    { x: FRAME_X - inset, y: FRAME_Y - inset },
    { x: FRAME_X + FRAME_SIZE + inset - corner, y: FRAME_Y - inset },
    { x: FRAME_X - inset, y: FRAME_Y + FRAME_SIZE + inset - corner },
    { x: FRAME_X + FRAME_SIZE + inset - corner, y: FRAME_Y + FRAME_SIZE + inset - corner },
  ];
  const cornerDelays = staggerDelays(corners.length, { dur: DUR, buildFrac: 0.25 });
  const cornerSquares = corners
    .map((c, i) => rectSquare({ x: c.x, y: c.y, size: corner, rx: 4, fill: i % 2 === 0 ? theme.red : theme.burgundyLight, delay: cornerDelays[i] }))
    .join("");

  let photo;
  if (avatar.available) {
    photo = `<image class="ln" style="animation-delay:0s" href="${avatar.dataUri}" x="${FRAME_X}" y="${FRAME_Y}" width="${FRAME_SIZE}" height="${FRAME_SIZE}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`;
  } else {
    photo = `
      <rect class="ln" style="animation-delay:0s" x="${FRAME_X}" y="${FRAME_Y}" width="${FRAME_SIZE}" height="${FRAME_SIZE}" rx="20" fill="${theme.bgRaised}" clip-path="url(#${clipId})"/>
      <text class="ln" style="animation-delay:0s" x="${FRAME_X + FRAME_SIZE / 2}" y="${FRAME_Y + FRAME_SIZE / 2 + 56}" font-size="180" font-weight="700" fill="${theme.red}" text-anchor="middle" opacity="0.85">M</text>
    `;
  }

  return `
    <defs><clipPath id="${clipId}"><rect x="${FRAME_X}" y="${FRAME_Y}" width="${FRAME_SIZE}" height="${FRAME_SIZE}" rx="20"/></clipPath></defs>
    <g filter="url(#${glowId})">${photo}</g>
    <rect x="${FRAME_X}" y="${FRAME_Y}" width="${FRAME_SIZE}" height="${FRAME_SIZE}" rx="20" fill="none" stroke="${theme.burgundyLight}" stroke-width="1.5" opacity="0.6"/>
    ${cornerSquares}
  `;
}

export default function header({ config, theme, fontFamily, fontCss, avatar }) {
  const { identity } = config;
  const clipId = "hdrClip";
  const glowId = "hdrGlow";

  const colX = FRAME_X + FRAME_SIZE + 72;
  const nameLetters = "MAHMOUD".split("");
  const letterDelays = staggerDelays(nameLetters.length, { dur: DUR, buildFrac: 0.3 });
  const nameSvg = nameLetters
    .map((ch, i) =>
      textLine({
        x: colX + i * 58,
        y: 182,
        text: ch,
        size: 78,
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
    rectSquare({ x: colX + i * 17, y: 218, size: 11, rx: 2, fill: i % 3 === 0 ? theme.red : theme.burgundyLight, delay: dividerDelays[i] })
  ).join("");

  const role = `${identity.role} · ${identity.roleSecondary}`;
  const location = identity.location;

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="20" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    ${photoFrame({ avatar, theme, clipId, glowId })}
    ${nameSvg}
    ${dividerSquares}
    ${textLine({ x: colX, y: 262, text: role, size: 24, weight: 400, fill: theme.textMuted })}
    <g class="ln" style="animation-delay:${(DUR * 0.32).toFixed(2)}s">
      <rect x="${colX}" y="290" width="12" height="12" rx="3" fill="${theme.red}" opacity="0.85"/>
      <text x="${colX + 22}" y="301" font-size="20" fill="${theme.textMuted}">${escapeXml(location)}</text>
    </g>
    <g class="ln" style="animation-delay:${(DUR * 0.55).toFixed(2)}s">
      <text x="${colX}" y="364" font-size="19" fill="${theme.textMuted}">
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
