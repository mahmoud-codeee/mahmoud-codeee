// profile/lib/avatar.mjs
// Turns profile/avatar.jpg into a 40x40 grid of flat colors using sharp's
// nearest-neighbour resize (true pixelation, no blur/anti-aliasing) so the
// header card can rebuild the portrait out of squares.
//
// If no photo has been supplied yet, we never invent or generate a face —
// instead we fall back to a procedural pixel-art "M" monogram built from a
// classic 5x7 bitmap font, scaled up with nearest-neighbour logic, so the
// system stays fully functional (and visually honest about being a
// placeholder) until a real photo is added.

import { existsSync } from "node:fs";
import sharp from "sharp";

export async function pixelateAvatar(avatarPath, grid = 40) {
  if (!existsSync(avatarPath)) {
    return { available: false, pixels: monogramPixels(grid) };
  }
  const { data } = await sharp(avatarPath)
    .rotate()
    .resize(grid, grid, { fit: "cover", kernel: "nearest" })
    .raw()
    .ensureAlpha()
    .toBuffer({ resolveWithObject: true });

  const pixels = [];
  for (let y = 0; y < grid; y++) {
    const row = [];
    for (let x = 0; x < grid; x++) {
      const i = (y * grid + x) * 4;
      row.push({ r: data[i], g: data[i + 1], b: data[i + 2] });
    }
    pixels.push(row);
  }
  return { available: true, pixels };
}

// 5x7 block "M" — a classic pixel bitmap font glyph.
const M_GLYPH = [
  "10001",
  "11011",
  "10101",
  "10101",
  "10001",
  "10001",
  "10001",
];

function monogramPixels(grid) {
  const cols = 5;
  const rows = 7;
  const pixels = [];
  for (let y = 0; y < grid; y++) {
    const row = [];
    const srcRow = Math.min(rows - 1, Math.floor((y / grid) * rows));
    for (let x = 0; x < grid; x++) {
      const srcCol = Math.min(cols - 1, Math.floor((x / grid) * cols));
      const on = M_GLYPH[srcRow][srcCol] === "1";
      if (!on) {
        row.push(null);
        continue;
      }
      // Subtle vertical gradient from red to burgundy for depth.
      const t = y / (grid - 1);
      row.push(lerpColor({ r: 225, g: 20, b: 26 }, { r: 110, g: 20, b: 32 }, t));
    }
    pixels.push(row);
  }
  return pixels;
}

function lerpColor(a, b, t) {
  return {
    r: Math.round(a.r + (b.r - a.r) * t),
    g: Math.round(a.g + (b.g - a.g) * t),
    b: Math.round(a.b + (b.b - a.b) * t),
  };
}
