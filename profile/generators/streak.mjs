// profile/generators/streak.mjs
// Card 6: the real contribution calendar (rounded squares, GitHub-heatmap
// style) plus current/longest streak, computed in fetch.mjs from the
// authenticated GraphQL contributionsCollection. Without a token, the
// grid renders as an explicitly labeled placeholder instead of guessed
// activity.

import { svgShell, rectSquare, textLine, staggerDelays, rowMajor, mixHex } from "../lib/svgkit.mjs";

const WIDTH = 1280;
const HEIGHT = 300;
const DUR = 12;
const CELL = 11;
const GAP = 3;
const GRID_X = 60;
const GRID_Y = 64;
const DAYS = 7;

function level(count, max) {
  if (!count) return 0;
  if (max <= 0) return 0;
  const r = count / max;
  if (r <= 0.25) return 1;
  if (r <= 0.5) return 2;
  if (r <= 0.75) return 3;
  return 4;
}

function buildWeeks(days) {
  // days are in chronological order ending "today"; pad the front so the
  // first column starts on a Sunday, matching GitHub's own calendar.
  if (!days.length) return [];
  const first = new Date(days[0].date + "T00:00:00Z");
  const pad = first.getUTCDay();
  const padded = [...Array(pad).fill(null), ...days];
  const weeks = [];
  for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));
  return weeks;
}

export default function streak({ config, theme, fontFamily, fontCss, data }) {
  const available = data.calendar?.available && data.streak?.available;
  const days = available ? data.calendar.days : [];
  // Without auth we still draw the 53x7 grid shape (all "no data" cells)
  // so the card's layout is recognizable — never fabricated activity,
  // just an honestly-empty skeleton with the label below explaining why.
  const weeks = available ? buildWeeks(days) : Array.from({ length: 53 }, () => Array(7).fill({ contributionCount: 0, date: null }));
  const max = Math.max(1, ...days.map((d) => d.contributionCount));

  const cells = [];
  let idx = 0;
  const totalCells = weeks.length * 7;
  const delays = staggerDelays(Math.max(totalCells, 1), { dur: DUR, buildFrac: 0.6, order: rowMajor });

  weeks.forEach((week, w) => {
    week.forEach((day, d) => {
      if (day) {
        const lvl = level(day.contributionCount, max);
        const fill = lvl === 0 ? theme.grid : mixHex(theme.grid, theme.red, 0.2 + lvl * 0.2);
        cells.push(
          rectSquare({
            x: GRID_X + w * (CELL + GAP),
            y: GRID_Y + d * (CELL + GAP),
            size: CELL,
            rx: 2.5,
            fill,
            delay: delays[idx],
          })
        );
      }
      idx++;
    });
  });

  const calendarWidthPx = weeks.length * (CELL + GAP);
  const statX = GRID_X + Math.max(calendarWidthPx, 400) + 56;

  const currentVal = available ? data.streak.current : null;
  const longestVal = available ? data.streak.longest : null;

  const statBlock = (x, label, value, sub) => `
    <text x="${x}" y="120" font-size="50" font-weight="700" fill="${theme.text}">${value ?? "—"}</text>
    <text x="${x}" y="146" font-size="14.5" fill="${theme.textMuted}" letter-spacing="1">${label.toUpperCase()}</text>
    ${sub ? `<text x="${x}" y="166" font-size="12.5" fill="${theme.textMuted}">${sub}</text>` : ""}
  `;

  const placeholderNote = !available
    ? textLine({
        x: GRID_X,
        y: HEIGHT - 20,
        text: "sample layout — real calendar & streak need an authenticated run (see README setup)",
        size: 13,
        weight: 400,
        fill: theme.textMuted,
      })
    : textLine({
        x: GRID_X,
        y: HEIGHT - 20,
        text: "source: github graphql contribution calendar · live",
        size: 13,
        weight: 400,
        fill: theme.textMuted,
      });

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="20" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    ${textLine({ x: GRID_X, y: 38, text: "contributions --last-year", size: 17, weight: 700, fill: theme.red })}
    <g class="ln" style="animation-delay:0s">${cells.join("")}</g>
    <line x1="${statX - 28}" y1="40" x2="${statX - 28}" y2="${HEIGHT - 40}" stroke="${theme.grid}" stroke-width="1"/>
    <g class="ln" style="animation-delay:${(DUR * 0.1).toFixed(2)}s">${statBlock(statX, "current streak", currentVal, available ? data.streak.currentRange?.start : null)}</g>
    <g class="ln" style="animation-delay:${(DUR * 0.2).toFixed(2)}s">${statBlock(statX + 170, "longest streak", longestVal, available ? `${data.streak.longestRange?.start} → ${data.streak.longestRange?.end}` : null)}</g>
    ${placeholderNote}
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: "Mahmoud's contribution streak",
    bg: theme.bg,
    fontCss,
    fontFamily,
    dur: DUR,
    body,
  });
}
