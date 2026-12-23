# SismoSmart web brand

The website uses the Pulse-S mark: two S hooks, rotations of each other, with a
seismic trace passing between them. The short horizontal lead-ins keep the
original seismic-wave concept.

| Surface | Hooks | Wave | Wordmark |
| --- | --- | --- | --- |
| Light surfaces and paper | `#1d3f8f` | `#22a04a` | `#0b1f1a` |
| Dark surfaces | `#5b8ff0` | `#22a04a` | `#eaf5ec` |

The mark does not use white. Navy is for the hooks only: the interface keeps the
forest-green theme rather than introducing a second blue palette. Live signal
green remains reserved for actual device-state visualization.

| Placement | Asset / display size |
| --- | --- |
| Site header | Inverse inline SVG, 48 × 48 CSS px, existing Sora wordmark |
| Footer | Theme-aware inline SVG, 56 × 56 CSS px |
| Press resources | Horizontal SVG, light/dark versions |
| Organization identity | Square SVG, 64 × 64 viewBox, white tile |
| Browser tabs | 16/32 px PNG, SVG, 16/32/48 px ICO; white tile, heavier compact mark in raster icons up to 32 px |
| Apple touch | 180 × 180 PNG, opaque full-bleed square |
| Web manifest | 192 × 192 and 512 × 512 PNG |
| Link previews | Existing 1200 × 630 card with updated mark |

The shared geometry and colours live in `src/lib/brand-geometry.ts`; the themed
inline mark reads the hook colour from `--brand-hook` in `src/app/globals.css`.
SVG assets require no external fonts or images: the downloadable horizontal
logos carry the Sora 700 wordmark as outlines (`scripts/brand-wordmark.mjs`),
while the on-page wordmark uses the existing site font. Regenerate the public
assets with `node scripts/generate-brand-assets.mjs` on pinned Node.
No new dependencies or runtime requests are required by the inline mark.
