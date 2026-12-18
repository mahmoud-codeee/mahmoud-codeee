// profile/lib/svgkit.mjs
// Shared SVG building blocks used by every card generator. The whole
// profile is built around one visual idea — "squares build themselves in,
// hold, clear, and rebuild" — so the stagger math and the two animation
// primitives (.sq for squares/tiles, .ln for text/lines/icons) live here
// once instead of being reimplemented per card.

export function escapeXml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
  }[c]));
}

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function rgbToHex({ r, g, b }) {
  return "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");
}

export function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Greedy word-wrap for plain SVG text, which never wraps on its own. */
export function wrapText(text, maxChars) {
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const srgb = [r, g, b]
    .map((v) => v / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Some brand logos (GitHub, Next.js) are pure black/near-black by design —
 * fine on a light chip, invisible on a dark one. If a given icon color
 * doesn't clear a minimal contrast ratio against the tile it sits on,
 * fall back to the theme's text color instead of shipping an invisible
 * logo.
 */
export function iconFillFor(iconHex, bgHex, textHex, minRatio = 1.6) {
  return contrastRatio(iconHex, bgHex) >= minRatio ? iconHex : textHex;
}

export function mixHex(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex({ r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t });
}

/**
 * Per-item animation-delay values that spread `count` items across the
 * first `buildFrac` of a `dur`-second cycle. Because every item shares the
 * same keyframes/duration and only the delay differs, the whole set builds
 * in a wave, holds together, then clears in the same wave pattern — and
 * loops forever in sync.
 */
export function staggerDelays(count, { dur, buildFrac = 0.3, order } = {}) {
  const indices = order ? order(count) : [...Array(count).keys()];
  const rank = new Array(count);
  indices.forEach((originalIndex, waveOrder) => {
    rank[originalIndex] = waveOrder;
  });
  const window = dur * buildFrac;
  return rank.map((waveOrder) => (count <= 1 ? 0 : (waveOrder / (count - 1)) * window));
}

/** Row-major order (default) — used when `order` is omitted. */
export function rowMajor(count) {
  return [...Array(count).keys()];
}

/** Orders a w*h grid outward from its visual center, for a "bloom" build. */
export function fromCenter(w, h) {
  const cells = [];
  const cx = (w - 1) / 2;
  const cy = (h - 1) / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      cells.push({ i: y * w + x, d: Math.hypot(x - cx, y - cy) });
    }
  }
  cells.sort((a, b) => a.d - b.d);
  return cells.map((c) => c.i);
}

const SQ_KEYFRAMES = `@keyframes sqPulse{0%{opacity:0;transform:scale(.45)}10%{opacity:1;transform:scale(1)}72%{opacity:1;transform:scale(1)}88%{opacity:0;transform:scale(.45)}100%{opacity:0;transform:scale(.45)}}`;
const LN_KEYFRAMES = `@keyframes lnPulse{0%{opacity:0}10%{opacity:1}76%{opacity:1}90%{opacity:0}100%{opacity:0}}`;
const CURSOR_KEYFRAMES = `@keyframes cursorBlink{0%,49%{opacity:1}50%,100%{opacity:0}}`;

export function baseStyle({ dur, fontFamily }) {
  return `
    text{font-family:"${fontFamily}",ui-monospace,"SFMono-Regular",Consolas,monospace;}
    .sq{opacity:0;animation:sqPulse ${dur}s ease-in-out infinite;transform-box:fill-box;transform-origin:center;}
    .ln{opacity:0;animation:lnPulse ${dur}s ease-in-out infinite;}
    .cursor{animation:cursorBlink 1s step-end infinite;}
    ${SQ_KEYFRAMES}${LN_KEYFRAMES}${CURSOR_KEYFRAMES}
    @media (prefers-reduced-motion: reduce){
      /* .sq's own transform is purely a CSS keyframe scale(), safe to cancel.
         .ln must NOT get transform:none here — several .ln groups (icon
         glyphs) carry a translate()+scale() SVG transform ATTRIBUTE for
         positioning, and CSS transform overrides that attribute per spec,
         which would snap every icon to the top-left corner at native size. */
      .sq{animation:none !important;opacity:1 !important;transform:none !important;}
      .ln{animation:none !important;opacity:1 !important;}
      .cursor{display:none;}
    }
  `;
}

export function glowFilter(id, color, deviation = 3) {
  return `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="0" stdDeviation="${deviation}" flood-color="${color}" flood-opacity="0.55"/></filter>`;
}

export function rectSquare({ x, y, size, rx = 3, fill, delay = 0, cls = "sq", filter, opacity }) {
  const f = filter ? ` filter="url(#${filter})"` : "";
  const op = opacity != null ? ` opacity="${opacity}"` : "";
  return `<rect class="${cls}" x="${x}" y="${y}" width="${size}" height="${size}" rx="${rx}" fill="${fill}" style="animation-delay:${delay.toFixed(3)}s"${f}${op}/>`;
}

export function textLine({
  x,
  y,
  text,
  size = 16,
  weight = 400,
  fill,
  delay = 0,
  cls = "ln",
  anchor = "start",
  spacing,
  opacityBase,
}) {
  const sp = spacing ? ` letter-spacing="${spacing}"` : "";
  const op = opacityBase != null ? ` opacity="${opacityBase}"` : "";
  return `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${sp}${op} style="animation-delay:${delay.toFixed(3)}s">${escapeXml(text)}</text>`;
}

export function svgShell({ width, height, title, bg, radius = 20, defsExtra = "", styleExtra = "", fontCss, dur, fontFamily, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
<title>${escapeXml(title)}</title>
<defs>${defsExtra}</defs>
<style>${fontCss}${baseStyle({ dur, fontFamily })}${styleExtra}</style>
<rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" fill="${bg}"/>
${body}
</svg>`;
}
