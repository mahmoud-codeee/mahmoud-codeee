#!/usr/bin/env node
// profile/lib/validate.mjs
// Sanity-checks every generated card: well-formed XML, a non-trivial
// rasterized size (catches an empty/broken render), and — since this is
// what actually goes in the README — that the <title> used for alt text
// isn't empty. Run with `npm run validate` after `npm run render`.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CARDS_DIR = path.resolve(__dirname, "../cards");

async function main() {
  const files = (await readdir(CARDS_DIR)).filter((f) => f.endsWith(".svg"));
  if (!files.length) {
    console.error("[validate] no SVGs found in profile/cards — run `npm run render` first.");
    process.exitCode = 1;
    return;
  }

  let failed = 0;
  for (const file of files) {
    const full = path.join(CARDS_DIR, file);
    const svg = await readFile(full, "utf8");
    try {
      if (!/^<svg[\s>]/.test(svg.trim())) throw new Error("does not start with <svg>");
      if (!svg.includes("</svg>")) throw new Error("missing closing </svg>");
      const titleMatch = svg.match(/<title>(.*?)<\/title>/s);
      if (!titleMatch || !titleMatch[1].trim()) throw new Error("missing/empty <title> (used as alt text)");

      const png = await sharp(Buffer.from(svg)).png().toBuffer();
      const meta = await sharp(png).metadata();
      if (!meta.width || !meta.height) throw new Error("rasterized with zero dimensions");

      console.log(`[validate] OK  ${file}  (${meta.width}x${meta.height}, ${(svg.length / 1024).toFixed(1)} KB source)`);
    } catch (err) {
      failed++;
      console.error(`[validate] FAIL ${file}: ${err.message}`);
    }
  }

  if (failed) {
    console.error(`[validate] ${failed}/${files.length} cards failed.`);
    process.exitCode = 1;
  } else {
    console.log(`[validate] all ${files.length} cards passed.`);
  }
}

main();
