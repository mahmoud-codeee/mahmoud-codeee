// profile/generators/projects.mjs
// Card 7: four project cards, one real GitHub repo each (verified against
// github.com/mahmoud-codeee — see profile/config.json). Each card is
// rendered standalone because GitHub's README renderer only lets an
// <img> point at a single link: render.mjs writes one SVG per project
// and README.md wraps each in its own `[![...](...)](repo-url)` link, so
// every card is genuinely clickable.

import { svgShell, rectSquare, textLine, staggerDelays, wrapText, escapeXml, iconFillFor } from "../lib/svgkit.mjs";
import { getIconByName } from "../lib/icons.mjs";

const WIDTH = 600;
const HEIGHT = 262;
const DUR = 9;

export function renderProjectCard({ project, theme, fontFamily, fontCss }) {
  const delays = staggerDelays(6, { dur: DUR, buildFrac: 0.4 });
  const descLines = wrapText(project.description, 48).slice(0, 3);

  const tagY = HEIGHT - 84;
  const tags = project.tech
    .map((tech, i) => {
      const icon = getIconByName(tech);
      const label = tech;
      const w = 18 + label.length * 8.1 + (icon ? 20 : 0);
      return { label, w, icon };
    })
    .reduce((acc, tag) => {
      const x = acc.x;
      acc.items.push({ ...tag, x });
      acc.x += tag.w + 10;
      return acc;
    }, { x: 32, items: [] }).items;

  const tagsSvg = tags
    .map((tag, i) => {
      const delay = delays[2 + (i % 3)];
      const pill = `<rect class="ln" style="animation-delay:${delay.toFixed(3)}s" x="${tag.x}" y="${tagY}" width="${tag.w}" height="28" rx="14" fill="${theme.bgRaised}" stroke="${theme.grid}"/>`;
      let inner;
      if (tag.icon) {
        const scale = 15 / 24;
        const fill = iconFillFor(tag.icon.hex, theme.bgRaised, theme.text);
        inner = `<g class="ln" style="animation-delay:${delay.toFixed(3)}s" transform="translate(${tag.x + 13},${tagY + 6.5}) scale(${scale})"><path d="${tag.icon.path}" fill="${fill}"/></g>` +
          textLine({ x: tag.x + (tag.icon ? 35 : 15), y: tagY + 19, text: tag.label, size: 13, weight: 400, fill: theme.textMuted, delay });
      } else {
        inner = textLine({ x: tag.x + 15, y: tagY + 19, text: tag.label, size: 13, weight: 400, fill: theme.textMuted, delay });
      }
      return pill + inner;
    })
    .join("");

  const descSvg = descLines
    .map((line, i) => textLine({ x: 32, y: 112 + i * 22, text: line, size: 15, weight: 400, fill: theme.textMuted, delay: delays[1] }))
    .join("");

  const linkLabel = project.demo ? "view live demo + source →" : "view source on github →";

  const body = `
    <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="18" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    ${rectSquare({ x: 32, y: 34, size: 15, rx: 3, fill: theme.red, delay: delays[0] })}
    ${textLine({ x: 58, y: 47, text: project.displayName, size: 21, weight: 700, fill: theme.text, delay: delays[0] })}
    ${descSvg}
    ${tagsSvg}
    <rect x="1" y="${HEIGHT - 42}" width="${WIDTH - 2}" height="1" fill="${theme.grid}"/>
    ${textLine({ x: 32, y: HEIGHT - 16, text: linkLabel, size: 14, weight: 400, fill: theme.red, delay: delays[5] })}
  `;

  return svgShell({
    width: WIDTH,
    height: HEIGHT,
    title: `${project.displayName} — ${escapeXml(project.description)}`,
    bg: theme.bg,
    fontCss,
    fontFamily,
    dur: DUR,
    body,
  });
}

export const PROJECTS_CARD = { width: WIDTH, height: HEIGHT };
