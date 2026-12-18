// profile/lib/avatar.mjs
// Loads profile/avatar.jpg as a natural, high-quality photo (resized/cropped
// to a square, encoded as a self-contained base64 JPEG data URI) for the
// header card — no pixelation, so facial detail and proportions stay
// intact. The file itself is only ever read here, never written to.
//
// If no photo has been supplied yet, we never invent or generate a face —
// header.mjs falls back to a plain styled "M" placeholder instead.

import { existsSync } from "node:fs";
import sharp from "sharp";

/**
 * @param {string} avatarPath absolute path to profile/avatar.jpg
 * @param {number} displaySize the square size (CSS px) the photo will be
 *   shown at in the card; the source is encoded at 2x that for crispness.
 */
export async function loadAvatarPhoto(avatarPath, displaySize = 360) {
  if (!existsSync(avatarPath)) {
    return { available: false, dataUri: null };
  }
  const encodeSize = displaySize * 2;
  const buffer = await sharp(avatarPath)
    .rotate()
    .resize(encodeSize, encodeSize, { fit: "cover" })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();

  return { available: true, dataUri: `data:image/jpeg;base64,${buffer.toString("base64")}` };
}
