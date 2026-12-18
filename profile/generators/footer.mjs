// profile/generators/footer.mjs
// Card 9: a terminal running `git push`, closing the loop on the
// "profile that builds itself" concept — the squares build all the way
// up to a shipped commit, then the whole thing resets and builds again.

import { svgShell, textLine, staggerDelays } from "../lib/svgkit.mjs";

const WIDTH = 1280;
const HEIGHT = 200;
const DUR = 10;

const LINES = [
  { text: "$ git add .", color: null },
  { text: "$ git commit -m \"feat: keep shipping\"", color: null },
  { text: "$ git push origin main", color: null },
  { text: "Enumerating objects, done.", color: "muted" },
  { text: "✓ pushed to mahmoud-codeee/main — open to Front-End Developer roles", color: "red" },
];

export default function footer({ config, theme, fontFamily, fontCss }) {
  const delays = staggerDelays(LINES.length, { dur: DUR, buildFrac: 0.55 });
  const startY = 56;
  const lineHeight = 24;

  const lines = LINES.map((line, i) => {
    const fill = line.color === "red" ? theme.red : line.color === "muted" ? theme.textMuted : theme.text;
    return textLine({ x: 48, y: startY + i * lineHeight, text: line.text, size: 14.5, weight: line.color === "red" ? 700 : 400, fill, delay: delays[i] });
  }).join("");

  const lastDelay = delays[delays.length - 1];

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="20" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    <rect x="1" y="1" width="${WIDTH - 2}" height="36" rx="20" fill="${theme.bgRaised}"/>
    <rect x="1" y="21" width="${WIDTH - 2}" height="16" fill="${theme.bgRaised}"/>
    <circle cx="26" cy="19" r="5" fill="${theme.red}" opacity="0.9"/>
    <circle cx="44" cy="19" r="5" fill="${theme.burgundyLight}" opacity="0.9"/>
    <circle cx="62" cy="19" r="5" fill="${theme.textMuted}" opacity="0.6"/>
    ${textLine({ x: WIDTH / 2, y: 23, text: "mahmoud@main — ~/mahmoud-codeee", size: 12.5, weight: 400, fill: theme.textMuted, anchor: "middle" })}
    ${lines}
    <text x="48" y="${startY + LINES.length * lineHeight}" font-size="14.5" fill="${theme.red}" class="ln cursor" style="animation-delay:${lastDelay.toFixed(3)}s">$ _</text>
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: "git push — thanks for stopping by",
    bg: theme.bg,
    fontCss,
    fontFamily,
    dur: DUR,
    body,
  });
}
