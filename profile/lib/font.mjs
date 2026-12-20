// profile/lib/font.mjs
// Subsets the two typefaces used across the generated graphics — Space
// Grotesk for every headline/display size, Space Mono for small tag/eyebrow
// labels only — down to the glyphs actually used, then embeds both as
// base64 data URIs so each SVG is fully self-contained (no external font
// request, works the same in GitHub's camo proxy as in a local preview).

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import subsetFont from "subset-font";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_DIR = path.resolve(__dirname, "../../node_modules/@fontsource");

const FAMILIES = {
  display: {
    dir: "space-grotesk",
    sources: { 500: "space-grotesk-latin-500-normal.woff2", 700: "space-grotesk-latin-700-normal.woff2" },
  },
  mono: {
    dir: "space-mono",
    sources: { 400: "space-mono-latin-400-normal.woff2", 700: "space-mono-latin-700-normal.woff2" },
  },
};

/**
 * Collect every unique character that will be rendered anywhere in the
 * profile, so each subset is as small as possible while never clipping a
 * glyph a graphic actually needs.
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

  // Baseline Latin set so digits, punctuation and any runtime-formatted
  // numbers/dates are always safe to render even if not present verbatim
  // in config.json.
  const baseline =
    " !\"#$%&'()*+,-./0123456789:;<=>?@" +
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`" +
    "abcdefghijklmnopqrstuvwxyz{|}~→·•%";

  chunks.push(baseline);
  const set = new Set(chunks.join("").split(""));
  return Array.from(set).join("");
}

async function buildFamilyCss(familyKey, familyName, text) {
  const { dir, sources } = FAMILIES[familyKey];
  const fontDir = path.join(PKG_DIR, dir, "files");
  const faces = await Promise.all(
    Object.entries(sources).map(async ([weight, file]) => {
      const srcBuf = await readFile(path.join(fontDir, file));
      const subset = await subsetFont(srcBuf, text, { targetFormat: "woff2" });
      const base64 = subset.toString("base64");
      return `@font-face{font-family:"${familyName}";font-style:normal;font-weight:${weight};src:url(data:font/woff2;charset=utf-8;base64,${base64}) format("woff2");font-display:block;}`;
    })
  );
  return faces.join("");
}

/**
 * Builds subsetted woff2 @font-face CSS for both families and returns the
 * combined <style> fragment plus both family names to reuse across every
 * generated graphic.
 */
export async function buildFontFaceCss(config) {
  const text = charsetFromConfig(config);
  const display = config.font?.display ?? "Space Grotesk";
  const mono = config.font?.mono ?? "Space Mono";

  const [displayCss, monoCss] = await Promise.all([
    buildFamilyCss("display", display, text),
    buildFamilyCss("mono", mono, text),
  ]);

  return { css: displayCss + monoCss, display, mono };
}
