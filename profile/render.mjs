#!/usr/bin/env node
// profile/render.mjs
//
// Reads profile/config.json + profile/data/github.json (+ profile/avatar.jpg
// and profile/assets/screenshots/*.jpg if present), and generates every
// graphic the README embeds for the "modern futuristic developer portfolio"
// system: hero, tech stack, experience, project cards, activity panel,
// contact banner, and the small link badges. Run `npm run fetch` first so
// data/github.json is up to date — render.mjs never calls the network
// itself, it only draws what it's given.

import { mkdir, writeFile, readFile, access, readdir, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildFontFaceCss } from "./lib/font.mjs";
import { loadAvatarPhoto } from "./lib/avatar.mjs";

import hero from "./generators/hero.mjs";
import stack from "./generators/stack.mjs";
import experience from "./generators/experience.mjs";
import activity from "./generators/activity.mjs";
import contact from "./generators/contact.mjs";
import { renderLinkButton, LINK_BUTTONS } from "./generators/links.mjs";
import { compositeProjectCard, renderProjectPlaceholder } from "./generators/projects.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CARDS_DIR = path.join(ROOT, "profile/cards");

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

async function writeCard(name, ext, data) {
  await writeFile(path.join(CARDS_DIR, `${name}.${ext}`), data, ext === "svg" ? "utf8" : undefined);
}

async function main() {
  await mkdir(CARDS_DIR, { recursive: true });

  // Clear previously generated graphics first so a renamed/removed one
  // never lingers as stale output alongside the new set.
  const existing = await readdir(CARDS_DIR).catch(() => []);
  await Promise.all(
    existing.filter((f) => f.endsWith(".svg") || f.endsWith(".png")).map((f) => unlink(path.join(CARDS_DIR, f)))
  );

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
    console.warn(`[render] ${config.identity.avatarPath} not found — rendering the hero without a portrait. Add a real photo and re-run to include it.`);
  }
  const avatar = await loadAvatarPhoto(avatarAbsPath, 560);

  const { css: fontCss, display, mono } = await buildFontFaceCss(config);
  const fonts = { display, mono };

  const theme = config.theme;
  const ctx = { config, data, theme, fontCss, fonts, avatar };

  await writeCard("hero", "svg", hero(ctx));
  await writeCard("stack", "svg", stack(ctx));
  await writeCard("experience", "svg", experience(ctx));
  await writeCard("activity", "svg", activity(ctx));
  await writeCard("contact", "svg", contact(ctx));

  for (const button of LINK_BUTTONS) {
    const svg = renderLinkButton({ button, theme, fontCss, fonts });
    await writeCard(`link-${button.key}`, "svg", svg);
  }

  for (const project of config.projects) {
    if (project.screenshot) {
      const screenshotAbsPath = path.join(ROOT, project.screenshot);
      const hasShot = await fileExists(screenshotAbsPath);
      if (hasShot) {
        const png = await compositeProjectCard({ project, fontCss, fonts, screenshotAbsPath });
        await writeCard(`project-${project.name}`, "png", png);
        continue;
      }
      console.warn(`[render] ${project.screenshot} not found for project "${project.name}" — falling back to the no-preview placeholder.`);
    }
    await writeCard(`project-${project.name}`, "svg", renderProjectPlaceholder({ project, theme, fontCss, fonts }));
  }

  console.log(`[render] wrote cards to ${path.relative(ROOT, CARDS_DIR)} (avatar: ${hasAvatar ? "real photo" : "placeholder"}, data source: ${data.source})`);
}

main().catch((err) => {
  console.error("[render] fatal:", err);
  process.exitCode = 1;
});
