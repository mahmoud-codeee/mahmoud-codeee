// profile/generators/activity.mjs
// One consolidated "GitHub Activity" panel in the futuristic glass system:
// real stat tiles, a top-languages bar list with a gradient fill, and
// streak numbers. Every number comes straight from profile/data/github.json
// (written by fetch.mjs); anything that needs an authenticated run and
// wasn't available is shown honestly as "—", never guessed.

import { svgShell, textLine, wrapText, sharedDefs, atmosphericBackground, glassPanel, gradientDivider } from "../lib/svgkit.mjs";
import { languageColor } from "../lib/langColors.mjs";

const WIDTH = 1280;
const HEIGHT = 680;
const PAD_X = 64;
const PANEL_X = 32;
const PANEL_W = WIDTH - PANEL_X * 2;
const LEFT_COL_W = 660;
const RIGHT_COL_X = PAD_X + LEFT_COL_W + 64;

function fmt(n) {
  if (n == null) return "—";
  return n.toLocaleString("en-US");
}

function statRow({ theme, fonts }, stats) {
  const colW = (PANEL_W - (PAD_X - PANEL_X) * 2) / stats.length;
  const startX = PAD_X;
  return stats
    .map((s, i) => {
      const cx = startX + colW * i + colW / 2;
      return `
        <text x="${cx}" y="188" font-size="44" font-weight="700" font-family="${fonts.display}" fill="${s.value == null ? theme.textMuted : "url(#accentGrad)"}" text-anchor="middle">${fmt(s.value)}</text>
        <text x="${cx}" y="214" font-size="13.5" font-weight="700" font-family="${fonts.mono}" fill="${theme.textMuted}" text-anchor="middle" letter-spacing="1.5">${s.label.toUpperCase()}</text>
        ${i > 0 ? `<line x1="${startX + colW * i}" y1="146" x2="${startX + colW * i}" y2="208" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>` : ""}
      `;
    })
    .join("");
}

function languageBars({ theme, fonts }, languages) {
  const top = languages.slice(0, 5);
  const rowH = 52;
  const barX = PAD_X;
  const barW = LEFT_COL_W;
  return top
    .map((lang, i) => {
      const y = 372 + i * rowH;
      const color = languageColor(lang.name, lang.color) ?? theme.blue;
      const fillW = Math.max(6, (barW * lang.pct) / 100);
      return `
        <text x="${barX}" y="${y}" font-size="16.5" font-weight="500" font-family="${fonts.display}" fill="${theme.text}">${lang.name}</text>
        <text x="${barX + barW}" y="${y}" font-size="14.5" font-weight="500" font-family="${fonts.display}" fill="${theme.textMuted}" text-anchor="end">${lang.pct.toFixed(1)}%</text>
        <rect x="${barX}" y="${y + 12}" width="${barW}" height="7" rx="3.5" fill="#FFFFFF" fill-opacity="0.08"/>
        <rect x="${barX}" y="${y + 12}" width="${fillW}" height="7" rx="3.5" fill="${color}"/>
      `;
    })
    .join("");
}

function streakBlock({ theme, fonts }, data) {
  const available = data.calendar?.available && data.streak?.available;
  const block = (y, label, value, sub) => `
    <text x="${RIGHT_COL_X}" y="${y}" font-size="46" font-weight="700" font-family="${fonts.display}" fill="${value == null ? theme.textMuted : theme.text}">${value ?? "—"}</text>
    <text x="${RIGHT_COL_X}" y="${y + 26}" font-size="13" font-weight="700" font-family="${fonts.mono}" fill="${theme.textMuted}" letter-spacing="1.5">${label.toUpperCase()}</text>
    ${sub ? `<text x="${RIGHT_COL_X}" y="${y + 46}" font-size="12.5" font-weight="500" font-family="${fonts.display}" fill="${theme.textMuted}">${sub}</text>` : ""}
  `;
  return `
    ${block(392, "current streak", available ? data.streak.current : null, available ? data.streak.currentRange?.start : null)}
    ${block(512, "longest streak", available ? data.streak.longest : null, available ? `${data.streak.longestRange?.start} → ${data.streak.longestRange?.end}` : null)}
  `;
}

export default function activity({ config, theme, fontCss, fonts, data }) {
  const s = data.stats;
  const stats = [
    { label: "commits", value: s.totalCommitContributions },
    { label: "pull requests", value: s.totalPullRequestContributions },
    { label: "issues", value: s.totalIssueContributions },
    { label: "stars", value: s.totalStars },
    { label: "repositories", value: s.totalRepos },
  ];
  const languages = data.languages?.length ? data.languages : [];

  const footnote = data.statsAvailable
    ? "source: github graphql api · live"
    : "commits / pull requests / issues and the contribution streak need an authenticated run (see README) — shown as “—”, never guessed · stars, repos and languages are real (REST)";

  const body = `
    ${atmosphericBackground({ width: WIDTH, height: HEIGHT, theme })}
    ${glassPanel({ x: PANEL_X, y: 32, w: PANEL_W, h: HEIGHT - 64, rx: 28 })}
    ${textLine({ x: PAD_X, y: 100, text: "GITHUB ACTIVITY", size: 15, weight: 700, fill: theme.blue, spacing: 2.5, font: fonts.mono })}
    ${statRow({ theme, fonts }, stats)}
    ${gradientDivider({ x: PAD_X, y: 256, w: PANEL_W - (PAD_X - PANEL_X) * 2 })}
    ${textLine({ x: PAD_X, y: 316, text: "TOP LANGUAGES", size: 13, weight: 700, fill: theme.textMuted, spacing: 2, font: fonts.mono })}
    ${textLine({ x: RIGHT_COL_X, y: 316, text: "CONTRIBUTIONS", size: 13, weight: 700, fill: theme.textMuted, spacing: 2, font: fonts.mono })}
    <line x1="${RIGHT_COL_X - 32}" y1="296" x2="${RIGHT_COL_X - 32}" y2="${HEIGHT - 96}" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    ${languages.length ? languageBars({ theme, fonts }, languages) : textLine({ x: PAD_X, y: 372, text: "not available without an authenticated run", size: 15, weight: 500, fill: theme.textMuted, font: fonts.display })}
    ${streakBlock({ theme, fonts }, data)}
    ${wrapText(footnote, 118)
      .map((line, i) => textLine({ x: PAD_X, y: HEIGHT - 66 + i * 20, text: line, size: 12, weight: 500, fill: theme.textMuted, font: fonts.display }))
      .join("")}
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: "Mahmoud's GitHub activity",
    bg: theme.bg,
    radius: 28,
    fontCss,
    defsExtra: sharedDefs(theme),
    body,
  });
}
