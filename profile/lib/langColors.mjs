// profile/lib/langColors.mjs
// GitHub's GraphQL API returns an official color per language, but the
// unauthenticated REST fallback does not. This is the same small set of
// well-known Linguist colors GitHub itself uses, for when we only have a
// language name and need a color to fall back on.

export const LINGUIST_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#563d7c",
  PHP: "#4F5D95",
  Blade: "#f7523f",
  PowerShell: "#012456",
  Python: "#3572A5",
  Java: "#b07219",
  "C#": "#178600",
  Shell: "#89e051",
  JSON: "#292929",
};

export function languageColor(name, fallback) {
  return LINGUIST_COLORS[name] ?? fallback;
}
