// profile/generators/projects.mjs
// Featured project cards. Where a project has a real screenshot (captured
// from its own live demo — see profile/assets/screenshots/), this
// composites a dark gradient scrim, title, description and tech chips
// directly onto the real image with sharp — the screenshot itself is never
// altered or fabricated, only the presentation chrome is added, the same
// way any real case-study site treats its own screenshots. A project with
// no live demo gets an honest glass placeholder instead of a faked image.

import sharp from "sharp";
import { readFile } from "node:fs/promises";
import { svgShell, textLine, wrapText, sharedDefs, atmosphericBackground, glassPanel, escapeXml } from "../lib/svgkit.mjs";
import { getIconByName } from "../lib/icons.mjs";

function techChips({ tech, fonts, x, y }) {
  let cx = x;
  const gap = 10;
  const out = tech
    .slice(0, 4)
    .map((name) => {
      const icon = getIconByName(name);
      const w = name.length * 7.8 + (icon ? 42 : 24);
      const markup = `
        <rect x="${cx}" y="${y}" width="${w}" height="32" rx="16" fill="#000000" fill-opacity="0.38" stroke="#FFFFFF" stroke-opacity="0.18"/>
        ${icon ? `<g transform="translate(${cx + 14},${y + 8}) scale(${16 / 24})"><path d="${icon.path}" fill="#FFFFFF"/></g>` : ""}
        ${textLine({ x: cx + (icon ? 36 : 14), y: y + 21, text: name, size: 13, weight: 700, fill: "#FFFFFF", font: fonts.display })}
      `;
      cx += w + gap;
      return markup;
    })
    .join("");
  return out;
}

export async function compositeProjectCard({ project, fontCss, fonts, screenshotAbsPath }) {
  const shotBuffer = await readFile(screenshotAbsPath);
  const meta = await sharp(shotBuffer).metadata();
  const W = meta.width;
  const H = meta.height;
  const radius = 26;

  const maskSvg = `<svg width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="${radius}" fill="#fff"/></svg>`;
  const maskBuffer = await sharp(Buffer.from(maskSvg)).png().toBuffer();

  const rounded = await sharp(shotBuffer)
    .composite([{ input: maskBuffer, blend: "dest-in" }])
    .png()
    .toBuffer();

  const scrimH = Math.min(Math.round(H * 0.6), 360);
  // The text zone (title/description/chips) sits on a fully solid block, not
  // just a dark gradient — a busy real screenshot (buttons, UI chrome) can
  // still read as distracting clutter behind text even at 80%+ black, so the
  // gradient only handles the smooth transition *above* that solid block.
  const solidH = 160;
  const descLines = wrapText(project.description, 78).slice(0, 1);

  const overlaySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      ${sharedDefs({ blue: "#4C8DFF", violet: "#9B5CFF" })}
      <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#000000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000000" stop-opacity="0.9"/>
      </linearGradient>
    </defs>
    <style>${fontCss}</style>
    <rect x="0" y="${H - scrimH}" width="${W}" height="${scrimH - solidH}" fill="url(#scrim)"/>
    <rect x="0" y="${H - solidH}" width="${W}" height="${solidH}" fill="#000000" opacity="0.985"/>
    <text x="40" y="${H - 96}" font-size="38" font-weight="700" font-family="${fonts.display}" fill="#FFFFFF">${escapeXml(project.displayName)}</text>
    ${descLines.map((l) => textLine({ x: 40, y: H - 60, text: l, size: 16, weight: 500, fill: "#E7E9F5", font: fonts.display })).join("")}
    ${techChips({ tech: project.tech, fonts, x: 40, y: H - 36 })}
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${radius}" fill="none" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1"/>
  </svg>`;

  const overlayBuffer = await sharp(Buffer.from(overlaySvg)).png().toBuffer();

  return sharp(rounded)
    .composite([{ input: overlayBuffer, blend: "over" }])
    .png()
    .toBuffer();
}

export function renderProjectPlaceholder({ project, theme, fontCss, fonts }) {
  const WIDTH = 1200;
  const HEIGHT = 360;
  const descLines = wrapText(project.description, 70).slice(0, 2);

  let chipX = 56;
  const chips = project.tech
    .map((name) => {
      const icon = getIconByName(name);
      const w = name.length * 8.2 + (icon ? 42 : 22);
      const markup = `
        <rect x="${chipX}" y="${HEIGHT - 72}" width="${w}" height="32" rx="16" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.16"/>
        ${icon ? `<g transform="translate(${chipX + 14},${HEIGHT - 64}) scale(${16 / 24})"><path d="${icon.path}" fill="#FFFFFF"/></g>` : ""}
        ${textLine({ x: chipX + (icon ? 36 : 14), y: HEIGHT - 51, text: name, size: 13, weight: 700, fill: theme.text, font: fonts.display })}
      `;
      chipX += w + 10;
      return markup;
    })
    .join("");

  const body = `
    ${atmosphericBackground({ width: WIDTH, height: HEIGHT, theme })}
    ${glassPanel({ x: 1, y: 1, w: WIDTH - 2, h: HEIGHT - 2, rx: 26 })}
    ${textLine({ x: 56, y: 92, text: "NO LIVE PREVIEW AVAILABLE", size: 12.5, weight: 700, fill: theme.textMuted, spacing: 2, font: fonts.mono })}
    ${textLine({ x: 56, y: 140, text: project.displayName, size: 32, weight: 700, fill: theme.text, font: fonts.display })}
    ${descLines.map((l, i) => textLine({ x: 56, y: 172 + i * 24, text: l, size: 16, weight: 500, fill: theme.textMuted, font: fonts.display })).join("")}
    ${chips}
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: `${project.displayName} — ${escapeXml(project.description)}`,
    bg: theme.bg,
    radius: 26,
    fontCss,
    defsExtra: sharedDefs(theme),
    body,
  });
}
