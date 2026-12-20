// profile/lib/svgkit.mjs
// Shared visual primitives for the "modern futuristic developer portfolio"
// system: a deep-charcoal background, a faint technical dot-grid, two soft
// blurred color orbs for atmosphere, glass panels, and a glowing gradient
// divider — reused by every generated graphic so they read as one system
// instead of each inventing its own chrome.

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

export function mixHex(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex({ r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t });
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

export function textLine({ x, y, text, size = 16, weight = 500, fill, anchor = "start", spacing, font }) {
  const sp = spacing ? ` letter-spacing="${spacing}"` : "";
  const ff = font ? ` font-family="${escapeXml(font)}"` : "";
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${sp}${ff}>${escapeXml(text)}</text>`;
}

/**
 * Defs shared by every graphic: the blue->violet accent gradient (diagonal
 * and horizontal variants), a soft and a wide blur filter for glow, and the
 * dot-grid pattern. Include once per svg via defsExtra.
 */
export function sharedDefs(theme) {
  return `
    <linearGradient id="accentGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${theme.blue}"/>
      <stop offset="1" stop-color="${theme.violet}"/>
    </linearGradient>
    <linearGradient id="accentGradH" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${theme.blue}"/>
      <stop offset="1" stop-color="${theme.violet}"/>
    </linearGradient>
    <filter id="glowSoft" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="12"/></filter>
    <filter id="glowOrb" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="80"/></filter>
    <pattern id="dotGrid" width="30" height="30" patternUnits="userSpaceOnUse">
      <circle cx="1.4" cy="1.4" r="1.4" fill="#FFFFFF" fill-opacity="0.07"/>
    </pattern>
    <linearGradient id="sheenFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.05"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
  `;
}

/** Base rect + dot-grid texture + two soft color orbs, drawn behind content. */
export function atmosphericBackground({ width, height, theme }) {
  const r = Math.min(width, height) * 0.42;
  return `
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#dotGrid)"/>
    <circle cx="${width * 0.06}" cy="${height * 0.08}" r="${r}" fill="${theme.blue}" opacity="0.30" filter="url(#glowOrb)"/>
    <circle cx="${width * 0.96}" cy="${height * 0.95}" r="${r}" fill="${theme.violet}" opacity="0.26" filter="url(#glowOrb)"/>
  `;
}

/** A translucent "glass" panel: low-alpha fill, soft border, faint top sheen. */
export function glassPanel({ x, y, w, h, rx = 20 }) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#FFFFFF" fill-opacity="0.045"/>
    <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="none" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1"/>
    <rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${Math.min(h * 0.55, 60)}" rx="${Math.max(rx - 1, 0)}" fill="url(#sheenFade)"/>
  `;
}

/** A glowing gradient rule — the system's replacement for a plain <hr>. */
export function gradientDivider({ x, y, w, h = 3 }) {
  return `
    <rect x="${x}" y="${y - 9}" width="${w}" height="${h + 18}" fill="url(#accentGradH)" opacity="0.3" filter="url(#glowSoft)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#accentGradH)"/>
  `;
}

/** A small glowing dot, used for status indicators and orbit nodes. */
export function glowDot({ cx, cy, r = 5, color }) {
  return `
    <circle cx="${cx}" cy="${cy}" r="${r * 2.2}" fill="${color}" opacity="0.35" filter="url(#glowSoft)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>
  `;
}

/** A small glass "chip" tag — mono label, used for tech tags and eyebrows. */
export function chip({ x, y, text, font, textColor, charW = 8.6, height = 32, padX = 16 }) {
  const w = text.length * charW + padX * 2;
  const markup = `
    ${glassPanel({ x, y, w, h: height, rx: height / 2 })}
    ${textLine({ x: x + padX, y: y + height / 2 + 4.5, text: text.toUpperCase(), size: 12.5, weight: 700, fill: textColor, spacing: 1, font })}
  `;
  return { width: w, markup };
}

export function svgShell({ width, height, title, bg, radius = 0, defsExtra = "", fontCss, body }) {
  const bgRect = bg ? `<rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" fill="${bg}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
<title>${escapeXml(title)}</title>
<defs>${defsExtra}</defs>
<style>${fontCss}</style>
${bgRect}
${body}
</svg>`;
}
