// profile/generators/experience.mjs
// A single glass timeline card for the real Ajarlee internship — role,
// company, dates, real highlights, and the real tech stack as chips — in
// the futuristic glass system.

import { svgShell, textLine, sharedDefs, atmosphericBackground, glassPanel, gradientDivider, chip, escapeXml } from "../lib/svgkit.mjs";

const WIDTH = 1280;
const PANEL_X = 32;
const PANEL_W = WIDTH - PANEL_X * 2;
const PAD_X = 64;

export default function experience({ config, theme, fontCss, fonts }) {
  const job = config.experience[0];

  const highlightsY0 = 320;
  const lineH = 40;
  const highlights = job.highlights
    .map((h, i) => {
      const y = highlightsY0 + i * lineH;
      return `
        <circle cx="${PAD_X + 5}" cy="${y - 6}" r="4" fill="url(#accentGrad)"/>
        ${textLine({ x: PAD_X + 22, y, text: h, size: 16.5, weight: 500, fill: theme.text, font: fonts.display })}
      `;
    })
    .join("");

  const chipsY = highlightsY0 + job.highlights.length * lineH + 20;
  let chipX = PAD_X;
  const chipGap = 12;
  const chipsMarkup = job.stack
    .map((tech) => {
      const { width, markup } = chip({ x: chipX, y: chipsY, text: tech, font: fonts.mono, textColor: theme.text, charW: 7.6, height: 30, padX: 14 });
      chipX += width + chipGap;
      return markup;
    })
    .join("");

  const height = chipsY + 60;

  const periodText = `${job.period.toUpperCase()} · ${job.status.toUpperCase()}`;
  const periodW = periodText.length * 7.4 + 32;

  const body = `
    ${atmosphericBackground({ width: WIDTH, height, theme })}
    ${glassPanel({ x: PANEL_X, y: 32, w: PANEL_W, h: height - 64, rx: 28 })}
    ${textLine({ x: PAD_X, y: 100, text: "EXPERIENCE", size: 15, weight: 700, fill: theme.blue, spacing: 2.5, font: fonts.mono })}
    ${gradientDivider({ x: PAD_X, y: 140, w: PANEL_W - (PAD_X - PANEL_X) * 2 })}
    ${textLine({ x: PAD_X, y: 206, text: job.title, size: 32, weight: 700, fill: theme.text, font: fonts.display })}
    ${textLine({ x: PAD_X, y: 238, text: `${job.company} — ${job.location}`, size: 18, weight: 500, fill: theme.textMuted, font: fonts.display })}
    ${glassPanel({ x: PAD_X, y: 262, w: periodW, h: 30, rx: 15 })}
    ${textLine({ x: PAD_X + 16, y: 282, text: periodText, size: 11.5, weight: 700, fill: theme.textMuted, spacing: 1, font: fonts.mono })}
    ${highlights}
    ${chipsMarkup}
  `;

  return svgShell({
    width: WIDTH,
    height,
    title: `${job.title} at ${job.company} — ${escapeXml(job.period)}`,
    bg: theme.bg,
    radius: 28,
    fontCss,
    defsExtra: sharedDefs(theme),
    body,
  });
}
