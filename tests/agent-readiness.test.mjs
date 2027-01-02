import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  getGlobalStructuredData,
  getHomeStructuredData,
  getPageStructuredData,
} from "../src/lib/structured-data.ts";

import { documentMetadata } from "../src/lib/document-metadata.ts";
import { locales, siteConfig } from "../src/lib/site.ts";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readText(relativePath) {
  return fs.readFileSync(path.join(rootDir, relativePath), "utf8");
}

async function loadRoute(relativePath) {
  const absolutePath = path.join(rootDir, relativePath);
  assert.equal(fs.existsSync(absolutePath), true, `${relativePath} must exist`);
  return import(pathToFileURL(absolutePath).href);
}

test("llms.txt is served as cacheable plain text", async () => {
  const { GET } = await loadRoute("src/app/llms.txt/route.ts");
  const response = GET();

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "text/plain; charset=utf-8");
  assert.match(response.headers.get("cache-control") ?? "", /max-age=3600/);
  assert.match(await response.text(), /^# SismoSmart/m);
});

test("llms.txt summary does not overstate validation-pending device capabilities", async () => {
  const { GET } = await loadRoute("src/app/llms.txt/route.ts");
  const body = await GET().text();

  assert.match(body, /pre-launch building seismic monitoring/i);
  assert.match(body, /design targets pending pilot validation/i);
  assert.doesNotMatch(body, /can notify a paired phone/i);
});

test("machine-readable sitemap and full context routes are public plain text", async () => {
  const sitemapModule = await loadRoute("src/app/sitemap.md/route.ts");
  const llmsFullModule = await loadRoute("src/app/llms-full.txt/route.ts");

  const sitemapResponse = sitemapModule.GET();
  const llmsFullResponse = llmsFullModule.GET();
  const sitemapBody = await sitemapResponse.text();
  const llmsFullBody = await llmsFullResponse.text();

  for (const response of [sitemapResponse, llmsFullResponse]) {
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "text/plain; charset=utf-8");
    assert.match(response.headers.get("cache-control") ?? "", /max-age=3600/);
  }

  assert.match(sitemapBody, /^# SismoSmart site map/m);
  assert.match(sitemapBody, /https:\/\/sismosmart\.com\/sitemap\.xml/);
  assert.match(sitemapBody, /https:\/\/sismosmart\.com\/llms-full\.txt/);
  assert.match(llmsFullBody, /^# SismoSmart expanded context/m);
  assert.match(llmsFullBody, /not yet generally available/i);
  assert.match(llmsFullBody, /https:\/\/sismosmart\.com\/en\/privacy/);
});

test("Pulse-S branding uses shared geometry and no instance-specific SVG definitions", () => {
  const source = readText("src/components/brand-mark.tsx");
  const geometry = readText("src/lib/brand-geometry.ts");
  const svg = readText("public/logo-symbol.svg");
  const layout = readText("src/app/[locale]/(site)/layout.tsx");
  assert.match(source, /brandGeometry/);
  assert.match(source, /aria-hidden="true"/);
  assert.doesNotMatch(source, /<defs|useId|<image/);
  assert.match(layout, /<BrandMark inverse/);
  for (const key of ["top", "bottom", "wave"]) {
    const value = geometry.match(new RegExp(key + ': "([^"]+)"'))?.[1];
    assert.ok(value);
    assert.ok(svg.includes(value));
  }
  assert.ok(Buffer.byteLength(svg) < 2048);
});

test("the mark keeps blue hooks and a green wave on light and dark surfaces", () => {
  // Stroke colours in drawing order: top hook, bottom hook, wave.
  const strokes = (source) => [...source.matchAll(/<path d="[^"]*" stroke="(#[0-9a-f]{6})"/g)].map((match) => match[1]);
  const onLight = ["#1d3f8f", "#1d3f8f", "#22a04a"];
  const onDark = ["#5b8ff0", "#5b8ff0", "#22a04a"];
  assert.deepEqual(strokes(readText("public/logo-symbol.svg")), onLight);
  assert.deepEqual(strokes(readText("public/logo-horizontal.svg")), onLight);
  assert.deepEqual(strokes(readText("public/logo-horizontal-inverse.svg")), onDark);
  const card = readText("public/images/og/sismosmart-og.svg");
  assert.deepEqual(strokes(card.match(/<!-- brand:start -->([\s\S]*?)<!-- brand:end -->/)?.[1] ?? ""), onDark);

  // The themed inline mark reads the hook colour from CSS in all three theme blocks.
  assert.match(readText("src/components/brand-mark.tsx"), /var\(--brand-hook\)/);
  const tokens = [...readText("src/app/globals.css").matchAll(/--brand-hook: (#[0-9a-f]{6});/g)];
  assert.deepEqual(tokens.map((match) => match[1]), [onLight[0], onDark[0], onDark[0]]);
});

test("downloadable horizontal logos do not depend on installed fonts", () => {
  for (const file of ["public/logo-horizontal.svg", "public/logo-horizontal-inverse.svg"]) {
    const svg = readText(file);
    assert.doesNotMatch(svg, /<text|font-family/, file);
    assert.match(svg, /<title>SismoSmart<\/title>/, file);
  }
});

test("the Apple touch icon is opaque into its corners", async () => {
  const { default: sharp } = await import("sharp");
  const { data, info } = await sharp(path.join(rootDir, "public/images/icons/apple-touch-icon.png"))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const alpha = (x, y) => data[(y * info.width + x) * 4 + 3];
  for (const [x, y] of [[0, 0], [179, 0], [0, 179], [179, 179]]) {
    assert.equal(alpha(x, y), 255, `corner ${x},${y}`);
  }
});

test("brand compatibility assets have exact dimensions and small transfer sizes", async () => {
  const { default: sharp } = await import("sharp");
  for (const [name, size, maxBytes] of [
    ["favicon-16x16.png", 16, 2048],
    ["favicon-32x32.png", 32, 3072],
    ["apple-touch-icon.png", 180, 12000],
    ["android-chrome-192x192.png", 192, 12000],
    ["android-chrome-512x512.png", 512, 32000],
  ]) {
    const file = path.join(rootDir, "public/images/icons", name);
    const metadata = await sharp(file).metadata();
    assert.equal(metadata.width, size);
    assert.equal(metadata.height, size);
    assert.ok(fs.statSync(file).size < maxBytes, name);
  }
  const ico = fs.readFileSync(path.join(rootDir, "public/images/icons/favicon.ico"));
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 3);
  assert.deepEqual([ico[6], ico[22], ico[38]], [16, 32, 48]);
  assert.ok(ico.length < 10000);
  const social = await sharp(path.join(rootDir, "public/images/og/sismosmart-og.png")).metadata();
  assert.equal(social.width, 1200);
  assert.equal(social.height, 630);
});

test("structured data exposes canonical identity and freshness fields", () => {
  for (const locale of ["en", "tr"]) {
    const home = getHomeStructuredData(locale);
    const homePage = home.find((entry) => entry["@type"] === "WebPage");
    const homeBreadcrumb = home.find((entry) => entry["@type"] === "BreadcrumbList");
    assert.equal(homePage?.url, `https://sismosmart.com/${locale}`);
    assert.equal(homeBreadcrumb?.itemListElement?.[0]?.item, `https://sismosmart.com/${locale}`);

    const howTo = getPageStructuredData(locale, "howItWorks").find(
      (entry) => entry["@type"] === "HowTo",
    );
    assert.equal(howTo?.url, `https://sismosmart.com/${locale}/how-it-works`);

    const technology = getPageStructuredData(locale, "technology").find(
      (entry) => entry["@type"] === "TechArticle",
    );
    assert.equal(technology?.url, `https://sismosmart.com/${locale}/technology`);
    assert.match(technology?.dateModified ?? "", /^\d{4}-\d{2}-\d{2}$/);

    const faq = getPageStructuredData(locale, "faq").find(
      (entry) => entry["@type"] === "FAQPage",
    );
    assert.equal(typeof faq?.name, "string");
    assert.ok((faq?.name?.length ?? 0) > 0);
    assert.equal(typeof faq?.description, "string");
    assert.ok((faq?.description?.length ?? 0) > 0);
    assert.equal(faq?.url, `https://sismosmart.com/${locale}/faq`);
  }
});


test("public pages advertise llms discovery and permissive snippet previews", async () => {
  const layoutSource = readText("src/app/_document/shell.tsx");
  assert.match(layoutSource, /rel=["']describedby["']/);
  assert.match(layoutSource, /llms\.txt/);

  const { buildPageMetadata } = await import("../src/lib/metadata.ts");
  const metadata = buildPageMetadata("en", "/", "Title", "Description");
  assert.equal(metadata.robots?.index, true);
  assert.equal(metadata.robots?.follow, true);
  assert.equal(metadata.robots?.["max-snippet"], -1);
  assert.equal(metadata.robots?.["max-image-preview"], "large");
});

test("machine-readable freshness dates reflect the current public content review", () => {
  const agentDiscovery = readText("src/lib/agent-discovery.ts");
  const structuredData = readText("src/lib/structured-data.ts");

  assert.match(agentDiscovery, /agentContentLastUpdated = "2026-12-26"/);
  assert.match(structuredData, /structuredDataModifiedDate = "2026-12-26"/);
});

test("English press metadata gives agents enough page context", () => {
  const source = readText("src/lib/page-content/en.ts");
  const match = source.match(
    /press:\s*\{[\s\S]*?meta:\s*\{\s*title:\s*["']Press kit["'],\s*description:\s*["']([^"']+)["']/,
  );

  assert.ok(match, "English press metadata must be present");
  assert.ok(match[1].length >= 50, `press description is only ${match[1].length} characters`);
});


test("shared product description and expanded agent context retain pilot evidence limits", async () => {
  const description = "SismoSmart is a pre-launch project developing a wall-mounted seismic monitoring device intended to record building motion for qualified post-event review.";
  assert.equal(siteConfig.description, description);
  assert.equal(documentMetadata.description, description);
  for (const locale of locales) {
    const organization = getGlobalStructuredData(locale).find(entry => entry["@type"] === "Organization");
    assert.equal(organization?.description, description, locale);
  }
  const { GET } = await loadRoute("src/app/llms-full.txt/route.ts");
  const body = await GET().text();
  for (const phrase of [
    description,
    "Three-axis motion measurement, continuous on-device recording, an on-device siren and phone notification are design targets pending pilot validation.",
    "Detection thresholds, false positives and missed events require labelled pilot evidence.",
    "At least 120 days of continuous recording on a card in the device, including during internet interruptions, is a design target; recording continuity depends on power and validated device behavior.",
    "Future reports may summarize validated measured quantities, such as peak ground acceleration and peak ground velocity, for qualified review.",
    "SismoSmart is not an emergency service and does not determine whether a building is safe. Follow official alerts and qualified engineers.",
  ]) assert.ok(body.includes(phrase), phrase);
  assert.equal(body.split(description).length - 1, 2);
  for (const unsupported of [
    "can notify a paired phone",
    "observes vibration continuously and distinguishes",
    "so a recording can survive",
    "Confirmed recordings can be summarized",
  ]) assert.ok(!body.includes(unsupported), unsupported);
});
