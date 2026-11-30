# SismoSmart web brand

The website uses the compact Pulse-S monogram from the approved brand direction
with the existing forest-green theme rather than introducing a second blue
palette. The short horizontal lead-in and open S silhouette retain the original
seismic-wave concept. Live signal green remains reserved for actual device-state
visualization.

| Placement | Asset / display size |
| --- | --- |
| Site header | Inverse inline SVG, 48 × 48 CSS px, existing Sora wordmark |
| Footer | Theme-aware inline SVG, 56 × 56 CSS px |
| Press resources | Horizontal SVG, light/dark versions |
| Organization identity | Square SVG, 64 × 64 viewBox |
| Browser tabs | 16/32 px PNG, SVG, 16/32/48 px ICO |
| Apple touch | 180 × 180 PNG |
| Web manifest | 192 × 192 and 512 × 512 PNG |
| Link previews | Existing 1200 × 630 card with updated mark |

The shared geometry lives in `src/lib/brand-geometry.ts`. SVG paths require no
external fonts or images; the on-page wordmark uses the existing site font.
Downloadable horizontal SVG text has a local font fallback. Regenerate the
public assets with `node scripts/generate-brand-assets.mjs` on pinned Node.
No new dependencies or runtime requests are required by the inline mark.
