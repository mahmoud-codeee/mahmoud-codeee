#!/usr/bin/env node
// profile/fetch.mjs
//
// Pulls real GitHub data for the configured username and writes it to
// profile/data/github.json, which render.mjs then turns into SVG cards.
//
// Auth: looks for PROFILE_TOKEN, then GITHUB_TOKEN (the default token
// GitHub Actions injects), then GH_TOKEN. A token is required to query the
// GraphQL API (contribution calendar, total commits/PRs/issues/reviews).
// With no token at all — e.g. running this locally without exporting
// anything — we fall back to the unauthenticated REST API, which still
// gives us real repo/star/language/follower numbers. Whatever can't be
// fetched is written as `null` with an explicit "unavailable" source label
// rather than a guessed number, per the "never invent data" rule.
//
// Nothing here ever writes a secret to disk: the token is only held in
// memory for the lifetime of this process and is never logged.

import { writeFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const config = JSON.parse(await readFile(path.join(ROOT, "profile/config.json"), "utf8"));
const USERNAME = config.identity.username;
const OUT_PATH = path.join(ROOT, "profile/data/github.json");

const TOKEN = process.env.PROFILE_TOKEN || process.env.GITHUB_TOKEN || process.env.GH_TOKEN || null;

const GRAPHQL_URL = "https://api.github.com/graphql";
const REST_BASE = "https://api.github.com";
const UA = "mahmoud-codeee-profile-builder";

async function graphql(query, variables = {}) {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: `bearer ${TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": UA,
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GraphQL HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(`GraphQL: ${json.errors.map((e) => e.message).join("; ")}`);
  return json.data;
}

async function rest(pathname) {
  const headers = { "User-Agent": UA, Accept: "application/vnd.github+json" };
  if (TOKEN) headers.Authorization = `bearer ${TOKEN}`;
  const res = await fetch(`${REST_BASE}${pathname}`, { headers });
  if (!res.ok) throw new Error(`REST HTTP ${res.status} for ${pathname}`);
  return res.json();
}

const USER_AND_REPOS_QUERY = `
query($login: String!) {
  user(login: $login) {
    createdAt
    followers { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
      totalCount
      nodes {
        name
        stargazerCount
        isArchived
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
  }
}`;

const CONTRIBUTIONS_QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

function aggregateLanguages(repoNodes) {
  const totals = new Map();
  for (const repo of repoNodes) {
    if (repo.isArchived) continue;
    for (const edge of repo.languages?.edges ?? []) {
      const key = edge.node.name;
      const prev = totals.get(key) ?? { name: key, color: edge.node.color, bytes: 0 };
      prev.bytes += edge.size;
      totals.set(key, prev);
    }
  }
  const list = Array.from(totals.values()).sort((a, b) => b.bytes - a.bytes);
  const grandTotal = list.reduce((s, l) => s + l.bytes, 0) || 1;
  return list.map((l) => ({ ...l, pct: (l.bytes / grandTotal) * 100 }));
}

function computeStreaks(days) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const sorted = days
    .filter((d) => d.date <= todayIso)
    .sort((a, b) => (a.date < b.date ? -1 : 1));

  let longest = 0,
    longestRange = null;
  let runStart = null,
    runLen = 0;

  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].contributionCount > 0) {
      if (runLen === 0) runStart = sorted[i].date;
      runLen++;
      if (runLen > longest) {
        longest = runLen;
        longestRange = { start: runStart, end: sorted[i].date };
      }
    } else {
      runLen = 0;
    }
  }

  // Current streak: walk back from the most recent day that has data.
  let current = 0;
  let currentRange = null;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].contributionCount > 0) {
      if (current === 0) currentRange = { end: sorted[i].date };
      current++;
    } else if (current > 0) {
      break;
    } else if (sorted[i].date !== todayIso) {
      // Allow "today has no contribution yet" without breaking the streak,
      // but any other zero-day before we've started counting ends it.
      break;
    }
  }
  if (currentRange) currentRange.start = sorted[sorted.length - current]?.date ?? currentRange.end;

  return {
    current,
    longest,
    currentRange,
    longestRange,
  };
}

async function fetchViaGraphQL() {
  const base = await graphql(USER_AND_REPOS_QUERY, { login: USERNAME });
  const user = base.user;
  if (!user) throw new Error("user not found");

  const createdYear = new Date(user.createdAt).getUTCFullYear();
  const currentYear = new Date().getUTCFullYear();

  let totalCommits = 0,
    totalIssues = 0,
    totalPRs = 0,
    totalReviews = 0;
  const allDays = [];

  for (let year = createdYear; year <= currentYear; year++) {
    const from = `${year}-01-01T00:00:00Z`;
    const to = `${year}-12-31T23:59:59Z`;
    const data = await graphql(CONTRIBUTIONS_QUERY, { login: USERNAME, from, to });
    const cc = data.user.contributionsCollection;
    totalCommits += cc.totalCommitContributions;
    totalIssues += cc.totalIssueContributions;
    totalPRs += cc.totalPullRequestContributions;
    totalReviews += cc.totalPullRequestReviewContributions;
    for (const week of cc.contributionCalendar.weeks) {
      for (const day of week.contributionDays) allDays.push(day);
    }
  }

  const repoNodes = user.repositories.nodes;
  const totalStars = repoNodes.reduce((s, r) => s + r.stargazerCount, 0);
  const streak = computeStreaks(allDays);

  // Keep roughly the last 53 weeks (371 days) of the merged calendar for
  // the streak card's heatmap — a normal GitHub-style 1-year view.
  const calendarDays = allDays.slice(-371);

  return {
    source: "graphql",
    fetchedAt: new Date().toISOString(),
    login: USERNAME,
    stats: {
      totalCommitContributions: totalCommits,
      totalPullRequestContributions: totalPRs,
      totalIssueContributions: totalIssues,
      totalPullRequestReviewContributions: totalReviews,
      totalStars,
      totalRepos: user.repositories.totalCount,
      followers: user.followers.totalCount,
    },
    statsAvailable: true,
    languages: aggregateLanguages(repoNodes),
    calendar: { days: calendarDays, available: true },
    streak: { ...streak, available: true },
  };
}

async function fetchViaRest() {
  const [userInfo, repos] = await Promise.all([
    rest(`/users/${USERNAME}`),
    rest(`/users/${USERNAME}/repos?per_page=100`),
  ]);

  const nonForkRepos = repos.filter((r) => !r.fork);
  const totalStars = nonForkRepos.reduce((s, r) => s + r.stargazers_count, 0);

  const languageTotals = new Map();
  for (const repo of nonForkRepos) {
    try {
      const langs = await rest(`/repos/${USERNAME}/${repo.name}/languages`);
      for (const [name, bytes] of Object.entries(langs)) {
        const prev = languageTotals.get(name) ?? { name, color: null, bytes: 0 };
        prev.bytes += bytes;
        languageTotals.set(name, prev);
      }
    } catch {
      // Skip a repo's language breakdown if the call fails; everything
      // else still renders with what we have.
    }
  }
  const langList = Array.from(languageTotals.values()).sort((a, b) => b.bytes - a.bytes);
  const grandTotal = langList.reduce((s, l) => s + l.bytes, 0) || 1;
  const languages = langList.map((l) => ({ ...l, pct: (l.bytes / grandTotal) * 100 }));

  return {
    source: "rest-fallback",
    fetchedAt: new Date().toISOString(),
    login: USERNAME,
    stats: {
      totalCommitContributions: null,
      totalPullRequestContributions: null,
      totalIssueContributions: null,
      totalPullRequestReviewContributions: null,
      totalStars,
      totalRepos: userInfo.public_repos,
      followers: userInfo.followers,
    },
    // Commit/PR/issue/review totals need the authenticated GraphQL API
    // (contributionsCollection). Without a token we genuinely cannot
    // measure them, so the renderer must label them as unavailable
    // instead of showing a fabricated number.
    statsAvailable: false,
    languages,
    calendar: { days: [], available: false },
    streak: { current: null, longest: null, available: false },
  };
}

async function main() {
  await mkdir(path.dirname(OUT_PATH), { recursive: true });

  let result;
  if (TOKEN) {
    try {
      result = await fetchViaGraphQL();
    } catch (err) {
      console.warn(`[fetch] GraphQL failed (${err.message}); falling back to REST.`);
      result = await fetchViaRest();
    }
  } else {
    console.warn("[fetch] No PROFILE_TOKEN/GITHUB_TOKEN/GH_TOKEN found; using unauthenticated REST (no contribution calendar/streak/commit totals).");
    result = await fetchViaRest();
  }

  await writeFile(OUT_PATH, JSON.stringify(result, null, 2) + "\n", "utf8");
  console.log(`[fetch] wrote ${path.relative(ROOT, OUT_PATH)} (source: ${result.source})`);
}

main().catch((err) => {
  console.error("[fetch] fatal:", err);
  process.exitCode = 1;
});
