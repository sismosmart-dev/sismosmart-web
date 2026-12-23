/** Regenerate the public logo files and icons from the shared Pulse-S geometry. */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { brandGeometry as mark } from "../src/lib/brand-geometry.ts";
import { wordmark } from "./brand-wordmark.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const iconDir = path.join(publicDir, "images", "icons");

// Stroke order (top hook, bottom hook, wave) is part of the asset contract tests.
function paths(hook, compact = false) {
  const hookWidth = compact ? mark.compactHookWidth : mark.hookWidth;
  const waveWidth = compact ? mark.compactWaveWidth : mark.waveWidth;
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${mark.top}" stroke="${hook}" stroke-width="${hookWidth}"/><path d="${mark.bottom}" stroke="${hook}" stroke-width="${hookWidth}"/><path d="${compact ? mark.compactWave : mark.wave}" stroke="${mark.waveColor}" stroke-width="${waveWidth}"/></g>`;
}

function svg(content, width, height) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>\n`;
}

// A white tile keeps the navy hooks readable on light and dark browser tabs.
// Favicons use the heavier compact mark at full size. iOS applies its own corner
// mask, so the Apple touch icon is a full-bleed square.
function tile({ compact = false, square = false } = {}) {
  const background = square
    ? `<rect width="64" height="64" fill="#ffffff"/>`
    : `<rect x=".5" y=".5" width="63" height="63" rx="13.5" fill="#ffffff" stroke="#d0d5dd"/>`;
  const symbol = paths(mark.hookColor, compact);
  return svg(`${background}${compact ? symbol : `<g transform="translate(4 4) scale(.875)">${symbol}</g>`}`, 64, 64);
}

function horizontal(inverse = false) {
  const hook = inverse ? mark.inverseHookColor : mark.hookColor;
  const ink = inverse ? mark.inverseWordmarkColor : mark.wordmarkColor;
  return svg(`<title>SismoSmart</title>${paths(hook)}<path fill="${ink}" d="${wordmark.path}"/>`, wordmark.width, 64);
}

async function png(size, options = { compact: size <= 32 }) {
  return sharp(Buffer.from(tile(options)), { density: size * 72 / 64 })
    .resize(size, size)
    .png({ compressionLevel: 9, palette: true, colours: 128, dither: 0 })
    .toBuffer();
}

function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const entry = 6 + i * 16;
    header[entry] = size;
    header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

await fs.mkdir(iconDir, { recursive: true });
await fs.writeFile(path.join(publicDir, "logo-symbol.svg"), tile());
await fs.writeFile(path.join(publicDir, "logo-horizontal.svg"), horizontal());
await fs.writeFile(path.join(publicDir, "logo-horizontal-inverse.svg"), horizontal(true));

const sizes = [
  [16, "favicon-16x16.png"],
  [32, "favicon-32x32.png"],
  [180, "apple-touch-icon.png"],
  [192, "android-chrome-192x192.png"],
  [512, "android-chrome-512x512.png"],
];
const buffers = new Map();
for (const [size, name] of sizes) {
  const data = await png(size, name === "apple-touch-icon.png" ? { square: true } : undefined);
  buffers.set(size, data);
  await fs.writeFile(path.join(iconDir, name), data);
}
await fs.writeFile(path.join(iconDir, "favicon.ico"), ico([
  { size: 16, data: buffers.get(16) },
  { size: 32, data: buffers.get(32) },
  { size: 48, data: await png(48) },
]));

// Update only the brand mark in the existing social card; retain its approved copy.
const ogPath = path.join(publicDir, "images", "og", "sismosmart-og.svg");
const og = await fs.readFile(ogPath, "utf8");
const brandGroup = `<!-- brand:start --><g transform="translate(88 86) scale(1.1875)">${paths(mark.inverseHookColor)}</g><!-- brand:end -->`;
const updated = og.replace(/<!-- brand:start -->[\s\S]*?<!-- brand:end -->/, brandGroup);
if (!updated.includes(brandGroup)) throw new Error("Missing social card brand marker");
await fs.writeFile(ogPath, updated);
await sharp(Buffer.from(updated)).png({ compressionLevel: 9 }).toFile(path.join(publicDir, "images", "og", "sismosmart-og.png"));
