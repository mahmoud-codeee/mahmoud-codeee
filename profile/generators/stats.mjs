// profile/generators/stats.mjs
// Card 4: real GitHub commits / PRs / issues / stars / repositories.
// Commit/PR/issue/review totals need the authenticated GraphQL API; if
// profile/fetch.mjs ran without a token, those three are rendered as
// "—" with an explicit footnote instead of a guessed number.

import { svgShell, rectSquare, textLine, staggerDelays } from "../lib/svgkit.mjs";

const WIDTH = 1280;
const HEIGHT = 230;
const DUR = 8;

function fmt(n) {
  if (n == null) return "—";
  return n.toLocaleString("en-US");
}

export default function stats({ config, theme, fontFamily, fontCss, data }) {
  const s = data.stats;
  const tiles = [
    { label: "commits", value: s.totalCommitContributions },
    { label: "pull requests", value: s.totalPullRequestContributions },
    { label: "issues", value: s.totalIssueContributions },
    { label: "stars", value: s.totalStars },
    { label: "repositories", value: s.totalRepos },
  ];

  const colW = WIDTH / tiles.length;
  const delays = staggerDelays(tiles.length, { dur: DUR, buildFrac: 0.45 });

  const cells = tiles
    .map((t, i) => {
      const cx = colW * i + colW / 2;
      const sqY = 60;
      const unavailable = t.value == null;
      const accent = unavailable ? theme.textMuted : theme.red;
      return `
        <g class="ln" style="animation-delay:${delays[i].toFixed(3)}s">
          ${rectSquare({ x: cx - 7, y: sqY, size: 14, rx: 3, fill: accent, delay: delays[i] })}
          <text x="${cx}" y="${sqY + 64}" font-size="40" font-weight="700" fill="${theme.text}" text-anchor="middle">${fmt(t.value)}</text>
          <text x="${cx}" y="${sqY + 92}" font-size="13.5" fill="${theme.textMuted}" text-anchor="middle" letter-spacing="1">${t.label.toUpperCase()}</text>
        </g>
        ${i > 0 ? `<line x1="${colW * i}" y1="40" x2="${colW * i}" y2="${HEIGHT - 40}" stroke="${theme.grid}" stroke-width="1"/>` : ""}
      `;
    })
    .join("");

  const footnote = data.statsAvailable
    ? "source: github graphql api (contributionsCollection, all years) · live"
    : "commits / PRs / issues need an authenticated run — shown as “—”, not guessed · stars & repos are real (REST)";

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="20" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    ${cells}
    ${textLine({ x: WIDTH / 2, y: HEIGHT - 16, text: footnote, size: 11.5, weight: 400, fill: theme.textMuted, anchor: "middle" })}
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: "Mahmoud's GitHub stats",
    bg: theme.bg,
    fontCss,
    fontFamily,
    dur: DUR,
    body,
  });
}
