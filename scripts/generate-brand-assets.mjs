/** Regenerate the small raster compatibility icons from the shared Pulse-S geometry. */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { brandGeometry as mark } from "../src/lib/brand-geometry.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const iconDir = path.join(publicDir, "images", "icons");

function paths(ink, accent, compact = false) {
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${mark.top}" stroke="${ink}" stroke-width="${mark.outlineWidth}"/><path d="${mark.bottom}" stroke="${accent}" stroke-width="${mark.outlineWidth}"/><path d="${compact ? mark.compactWave : mark.wave}" stroke="${accent}" stroke-width="${compact ? mark.compactWaveWidth : mark.waveWidth}"/></g>`;
}

function svg(content, width, height) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>\n`;
}

// A solid, neutral dark tile remains legible against light and dark browser tabs.
function tile(compact = false) {
  return svg(`<rect width="64" height="64" rx="14" fill="${mark.ink}"/><g transform="translate(4 4) scale(.875)">${paths(mark.inverseInk, mark.inverseAccent, compact)}</g>`, 64, 64);
}

function horizontal(inverse = false) {
  const ink = inverse ? mark.inverseInk : mark.ink;
  const accent = inverse ? mark.inverseAccent : mark.accent;
  return svg(`<title>SismoSmart</title>${paths(ink, accent)}<text x="74" y="45" fill="${ink}" font-family="Sora, Arial, sans-serif" font-size="36" font-weight="700">SismoSmart</text>`, 320, 64);
}

async function png(size) {
  return sharp(Buffer.from(tile(size <= 32)), { density: size * 72 / 64 })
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
  const data = await png(size);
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
const brandGroup = `<!-- brand:start --><g transform="translate(88 86) scale(1.1875)">${paths(mark.inverseInk, mark.inverseAccent)}</g><!-- brand:end -->`;
const updated = og.replace(/<!-- brand:start -->[\s\S]*?<!-- brand:end -->/, brandGroup);
if (!updated.includes(brandGroup)) throw new Error("Missing social card brand marker");
await fs.writeFile(ogPath, updated);
await sharp(Buffer.from(updated)).png({ compressionLevel: 9 }).toFile(path.join(publicDir, "images", "og", "sismosmart-og.png"));
