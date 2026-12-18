// profile/generators/about.mjs
// Card 2: animated terminal running `git log` over the real career
// timeline from profile/config.json (education -> internship -> today).

import { svgShell, textLine, rectSquare, staggerDelays, escapeXml } from "../lib/svgkit.mjs";

const WIDTH = 1280;
const HEIGHT = 460;
const DUR = 14;

const TYPE_GLYPH = { init: "●", commit: "●", merge: "◆", tag: "■", branch: "▲", status: "▶" };

export default function about({ config, theme, fontFamily, fontCss }) {
  const rows = config.timeline;
  const delays = staggerDelays(rows.length, { dur: DUR, buildFrac: 0.6 });

  const lineHeight = 34;
  const startY = 100;

  const lines = rows
    .map((row, i) => {
      const y = startY + i * lineHeight;
      const glyph = TYPE_GLYPH[row.type] ?? "●";
      const color = row.type === "merge" || row.type === "tag" ? theme.red : theme.burgundyLight;
      return `
        <g class="ln" style="animation-delay:${delays[i].toFixed(3)}s">
          <text x="64" y="${y}" font-size="16.5" fill="${color}">${glyph}</text>
          <text x="86" y="${y}" font-size="16.5" fill="${theme.text}">${escapeXml(row.label)}</text>
          <text x="86" y="${y + 18}" font-size="14" fill="${theme.textMuted}">   # ${escapeXml(row.detail)}</text>
        </g>`;
    })
    .join("");

  const connector = rows
    .slice(0, -1)
    .map((_, i) => {
      const y1 = startY + i * lineHeight - 4;
      const y2 = startY + (i + 1) * lineHeight - 4;
      return `<line class="ln" style="animation-delay:${delays[i].toFixed(3)}s" x1="68" y1="${y1}" x2="68" y2="${y2}" stroke="${theme.grid}" stroke-width="2"/>`;
    })
    .join("");

  const dotsDelays = staggerDelays(3, { dur: DUR, buildFrac: 0.1 });
  const trafficDots = [theme.red, theme.burgundyLight, theme.textMuted]
    .map((c, i) => `<circle cx="${30 + i * 20}" cy="30" r="6" fill="${c}" opacity="0.9"/>`)
    .join("");

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="20" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    <rect x="1" y="1" width="${WIDTH - 2}" height="48" rx="20" fill="${theme.bgRaised}"/>
    <rect x="1" y="33" width="${WIDTH - 2}" height="16" fill="${theme.bgRaised}"/>
    ${trafficDots}
    ${textLine({ x: WIDTH / 2, y: 30, text: "mahmoud@career — git log --graph --oneline", size: 14, weight: 400, fill: theme.textMuted, anchor: "middle" })}
    ${connector}
    ${lines}
    <text x="64" y="${HEIGHT - 26}" font-size="15.5" fill="${theme.red}" class="ln cursor" style="animation-delay:${(DUR * 0.62).toFixed(2)}s">$ _</text>
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: "About Mahmoud — career git log",
    bg: theme.bg,
    fontCss,
    fontFamily,
    dur: DUR,
    body,
  });
}
