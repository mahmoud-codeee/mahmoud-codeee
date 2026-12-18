// profile/lib/font.mjs
// Subsets JetBrains Mono down to only the glyphs actually used across all
// cards, then embeds the result as a base64 data URI so every generated SVG
// is fully self-contained (no external font request, no FOUT/FOIT, works
// the same in GitHub's camo proxy as it does in a local browser preview).

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import subsetFont from "subset-font";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONT_DIR = path.resolve(
  __dirname,
  "../../node_modules/@fontsource/jetbrains-mono/files"
);

const SOURCES = {
  400: "jetbrains-mono-latin-400-normal.woff2",
  700: "jetbrains-mono-latin-700-normal.woff2",
};

/**
 * Collect every unique character that will be rendered anywhere in the
 * profile, so the subset is as small as possible while never clipping a
 * glyph a card actually needs.
 */
export function charsetFromConfig(config) {
  const chunks = [];
  const walk = (value) => {
    if (value == null) return;
    if (typeof value === "string") chunks.push(value);
    else if (typeof value === "number") chunks.push(String(value));
    else if (Array.isArray(value)) value.forEach(walk);
    else if (typeof value === "object") Object.values(value).forEach(walk);
  };
  walk(config);

  // Baseline ASCII set so terminal chrome ($ > # etc.), digits, punctuation
  // and any runtime-formatted numbers/dates are always safe to render.
  const baseline =
    " !\"#$%&'()*+,-./0123456789:;<=>?@" +
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`" +
    "abcdefghijklmnopqrstuvwxyz{|}~→↗█▓▒░●○◆■▲▶✓";

  chunks.push(baseline);
  const set = new Set(chunks.join("").split(""));
  return Array.from(set).join("");
}

/**
 * Builds subsetted woff2 buffers for regular (400) and bold (700) weights
 * and returns a <style> fragment with both @font-face declarations plus
 * the shared font-family name to reuse in every card's CSS.
 */
export async function buildFontFaceCss(config) {
  const text = charsetFromConfig(config);
  const family = config.font?.family ?? "JetBrains Mono";

  const faces = await Promise.all(
    Object.entries(SOURCES).map(async ([weight, file]) => {
      const srcBuf = await readFile(path.join(FONT_DIR, file));
      const subset = await subsetFont(srcBuf, text, { targetFormat: "woff2" });
      const base64 = subset.toString("base64");
      return `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};src:url(data:font/woff2;charset=utf-8;base64,${base64}) format("woff2");font-display:block;}`;
    })
  );

  return { css: faces.join(""), family };
}
