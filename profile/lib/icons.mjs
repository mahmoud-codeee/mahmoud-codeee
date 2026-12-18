// profile/lib/icons.mjs
// Thin wrapper around the `simple-icons` package. Looks a brand icon up by
// its simple-icons slug (e.g. "nextdotjs", "tailwindcss") and returns its
// vector path + official brand color, ready to drop into an SVG <path>.
// If a technology has no simple-icons entry (e.g. Yup), callers get `null`
// back and must fall back to a plain monogram tile — we never fabricate a
// logo that doesn't exist.

import * as simpleIcons from "simple-icons";

// Best-effort name -> simple-icons slug lookup for free-text tech labels
// (e.g. project "tech" arrays in config.json) that don't already carry an
// explicit slug the way profile/config.json's skills lists do.
const NAME_TO_SLUG = {
  javascript: "javascript",
  typescript: "typescript",
  react: "react",
  "next.js": "nextdotjs",
  "html5": "html5",
  "css3": "css",
  "tailwind css": "tailwindcss",
  vite: "vite",
  redux: "redux",
  git: "git",
  github: "github",
  mysql: "mysql",
  "framer motion": "framer",
  formik: "formik",
};

export function getIconByName(name) {
  const slug = NAME_TO_SLUG[name.toLowerCase()];
  return slug ? getIcon(slug) : null;
}

export function getIcon(slug) {
  if (!slug) return null;
  const key = "si" + slug.charAt(0).toUpperCase() + slug.slice(1);
  const icon = simpleIcons[key];
  if (!icon) return null;
  return { path: icon.path, hex: `#${icon.hex}`, title: icon.title };
}
