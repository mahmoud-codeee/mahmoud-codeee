#!/usr/bin/env node
// profile/render.mjs
//
// Reads profile/config.json + profile/data/github.json (+ profile/avatar.jpg
// if present), generates every SVG card in both dark and light variants,
// and writes them to profile/cards/. Run `npm run fetch` first so
// data/github.json is up to date — render.mjs never calls the network
// itself, it only draws what it's given.

import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildFontFaceCss } from "./lib/font.mjs";
import { pixelateAvatar } from "./lib/avatar.mjs";

import header from "./generators/header.mjs";
import about from "./generators/about.mjs";
import stack from "./generators/stack.mjs";
import stats from "./generators/stats.mjs";
import languages from "./generators/languages.mjs";
import streak from "./generators/streak.mjs";
import footer from "./generators/footer.mjs";
import { renderProjectCard } from "./generators/projects.mjs";
import { renderLinkButton, LINK_BUTTONS } from "./generators/links.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CARDS_DIR = path.join(ROOT, "profile/cards");
const MODES = ["dark", "light"];

async function fileExists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function loadJson(relPath) {
  return JSON.parse(await readFile(path.join(ROOT, relPath), "utf8"));
}

async function writeCard(name, mode, svg) {
  await writeFile(path.join(CARDS_DIR, `${name}-${mode}.svg`), svg, "utf8");
}

async function main() {
  await mkdir(CARDS_DIR, { recursive: true });

  const config = await loadJson("profile/config.json");

  let data;
  try {
    data = await loadJson("profile/data/github.json");
  } catch {
    console.warn("[render] profile/data/github.json not found — run `npm run fetch` first. Using an empty/unavailable dataset.");
    data = {
      source: "none",
      statsAvailable: false,
      stats: { totalCommitContributions: null, totalPullRequestContributions: null, totalIssueContributions: null, totalStars: 0, totalRepos: 0, followers: 0 },
      languages: [],
      calendar: { days: [], available: false },
      streak: { current: null, longest: null, available: false },
    };
  }

  const avatarAbsPath = path.join(ROOT, config.identity.avatarPath);
  const hasAvatar = await fileExists(avatarAbsPath);
  if (!hasAvatar) {
    console.warn(`[render] ${config.identity.avatarPath} not found — rendering the placeholder "M" monogram instead of a portrait. Add a real photo and re-run to replace it.`);
  }
  const avatar = await pixelateAvatar(avatarAbsPath, 40);

  const { css: fontCss, family: fontFamily } = await buildFontFaceCss(config);

  for (const mode of MODES) {
    const theme = config.theme[mode];
    const ctx = { config, data, theme, mode, fontCss, fontFamily, avatar };

    await writeCard("header", mode, header(ctx));
    await writeCard("about", mode, about(ctx));
    await writeCard("stack", mode, stack(ctx));
    await writeCard("stats", mode, stats(ctx));
    await writeCard("languages", mode, languages(ctx));
    await writeCard("streak", mode, streak(ctx));
    await writeCard("footer", mode, footer(ctx));

    for (const project of config.projects) {
      const svg = renderProjectCard({ project, theme, fontFamily, fontCss });
      await writeCard(`project-${project.name}`, mode, svg);
    }

    for (const button of LINK_BUTTONS) {
      const svg = renderLinkButton({ button, theme, fontFamily, fontCss });
      await writeCard(`link-${button.key}`, mode, svg);
    }
  }

  console.log(`[render] wrote cards to ${path.relative(ROOT, CARDS_DIR)} (avatar: ${hasAvatar ? "real photo" : "placeholder monogram"}, data source: ${data.source})`);
}

main().catch((err) => {
  console.error("[render] fatal:", err);
  process.exitCode = 1;
});
