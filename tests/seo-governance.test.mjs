import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import sitemap from "../src/app/sitemap.ts";
import nextConfig from "../next.config.ts";
import { browserPreferredLocale, suggestedLocale } from "../src/lib/browser-language.ts";
import { getPageStructuredData } from "../src/lib/structured-data.ts";
import robots from "../src/app/robots.ts";
import { webManifest } from "../src/app/manifest-data.ts";
import { renderAgentPageMarkdown } from "../src/lib/markdown-content.ts";
import { buildPageMetadata } from "../src/lib/metadata.ts";
import {
  getFooterNavigation,
  getPages,
  getPrimaryNavigation,
  routeSegments,
  staticPageKeys,
} from "../src/lib/pages.ts";
import {
  getCopy,
  locales,
  productStageNotices,
  safetyNotices,
  siteConfig,
} from "../src/lib/site.ts";

import {
  getGuides,
  getGuideCanonicalPath,
  getGuideAlternates,
  getGuideByTranslationKey,
} from "../src/lib/guides/catalog.ts";
import { guideLocales, guideTranslationKeys } from "../src/lib/guides/types.ts";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

async function read(relativePath) {
  return fs.readFile(path.join(root, relativePath), "utf8");
}

async function exists(relativePath) {
  try {
    await fs.access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

test("language suggestion respects browser order and prior explicit choice", () => {
  const samples = [
    [["tr-TR", "en-US"], "tr"],
    [["es-MX", "es-ES"], "es"],
    [["pt-BR"], "pt"],
    [["id-ID"], "id"],
    [["it-IT"], "it"],
    [["en-GB", "tr-TR"], "en"],
    [["de-DE", "tr-TR"], "tr"],
    [["de-DE"], null],
    [[], null],
  ];
  for (const [languages, expected] of samples) {
    assert.equal(browserPreferredLocale(languages), expected);
  }
  assert.equal(suggestedLocale("en", "tr", ["es-ES"]), "tr");
  assert.equal(suggestedLocale("en", "en", ["tr-TR"]), null);
  assert.equal(suggestedLocale("en", "bad", ["tr-TR"]), "tr");
  assert.equal(suggestedLocale("en", null, ["tr-TR"]), "tr");
  assert.equal(suggestedLocale("en", null, ["en-US"]), null);
  assert.equal(suggestedLocale("tr", "es", ["es-ES"]), null);
});

test("language suggestion cannot force redirects or hide localized pages", async () => {
  const component = await read("src/components/language-suggestion.tsx");
  const layout = await read("src/app/[locale]/(site)/layout.tsx");
  const proxy = await read("src/proxy.ts");
  const config = await nextConfig.redirects();
  assert.match(component, /data-language-suggestion/);
  assert.match(component, /currentLocale !== "en"/);
  assert.match(component, /window\.location\.pathname/);
  assert.match(component, /window\.localStorage/);
  assert.match(layout, /<LanguageSuggestion currentLocale=\{locale\}/);
  assert.match(layout, /data-locale-switch=\{entry\}/);
  assert.doesNotMatch(component, /window\.location\.replace|window\.location\.assign|router\.replace/);
  assert.doesNotMatch(proxy, /Accept-Language|geoip|geolocation/i);
  assert.ok(config.some((item) => item.source === "/" && item.destination === "/en"));
});

test("root permanently redirects to the intentional default locale", async () => {
  const source = await read("src/app/(default)/page.tsx");
  const nextConfig = await read("next.config.ts");
  assert.match(source, /permanentRedirect/);
  assert.match(source, /defaultLocale/);
  assert.match(nextConfig, /destination:\s*basePath \? basePath\.concat\("\/en"\) : "\/en"[^}]*?permanent:\s*true/);
  assert.doesNotMatch(source, /Continue to SismoSmart/);
});

test("legacy unlocalized how-it-works points to the canonical English page", async () => {
  const redirects = await nextConfig.redirects();
  const legacy = redirects.find((redirect) => redirect.source === "/how-it-works");
  assert.deepEqual(legacy, {
    source: "/how-it-works",
    destination: "/en/how-it-works",
    permanent: true,
  });
});

test("pre-launch product pages do not claim unavailable Product rich results", () => {
  for (const locale of locales) {
    const entries = getPageStructuredData(locale, "product");
    assert.equal(entries.some((item) => item["@type"] === "Product"), false);
    const page = entries.find((item) => item["@type"] === "WebPage");
    assert.equal(page?.url, `${siteConfig.url}/${locale}/product`);
    assert.equal(page?.inLanguage, locale);
    assert.equal(page?.about?.["@type"], "Thing");
    assert.match(page?.about?.name ?? "", /pre-launch/i);
  }
});

test("canonical metadata and hreflang stay aligned for every locale and route", () => {
  const routePaths = ["/", ...staticPageKeys.map((key) => routeSegments[key])];
  for (const locale of locales) {
    for (const routePath of routePaths) {
      const metadata = buildPageMetadata(locale, routePath, "Title", "Description");
      const suffix = routePath === "/" ? "" : routePath;
      const canonical = `${siteConfig.url}/${locale}${suffix}`;
      assert.equal(metadata.alternates?.canonical, canonical);
      assert.equal(
        metadata.alternates?.types?.["text/markdown"],
        `${canonical}.md`,
      );
      assert.equal(metadata.openGraph?.url, canonical);
      assert.equal(metadata.alternates?.languages?.["x-default"], `${siteConfig.url}/en${suffix}`);
      for (const alternateLocale of locales) {
        assert.equal(
          metadata.alternates?.languages?.[alternateLocale],
          `${siteConfig.url}/${alternateLocale}${suffix}`,
        );
      }
    }
  }
});

test("sitemap contains each canonical indexable locale route exactly once", () => {
  const entries = sitemap();
  const expectedStaticCount = locales.length * (1 + staticPageKeys.length);
  const guideDetailCount = guideLocales.length * guideTranslationKeys.length;
  const hubCount = guideLocales.length;
  const expectedCount = expectedStaticCount + hubCount + guideDetailCount;
  assert.equal(entries.length, expectedCount);
  const urls = entries.map((entry) => entry.url);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.every((url) => url.startsWith(`${siteConfig.url}/`)));
  assert.ok(urls.every((url) => !url.includes("/api/")));
  assert.ok(!urls.includes(siteConfig.url));
  for (const entry of entries) {
    const isGuide = entry.url.includes("/guides");
    assert.equal(entry.alternates?.languages?.["x-default"]?.startsWith(`${siteConfig.url}/en`), true);
    if (isGuide) {
      assert.deepEqual(
        Object.keys(entry.alternates?.languages || {}).sort(),
        ["en", "tr", "x-default"].sort(),
      );
    } else {
      assert.deepEqual(
        Object.keys(entry.alternates?.languages || {}).sort(),
        [...locales, "x-default"].sort(),
      );
    }
  }
});

test("sitemap contains exactly 98 entries: 84 static plus 14 guide entries", () => {
  const entries = sitemap();
  const expectedStaticCount = locales.length * (1 + staticPageKeys.length);
  const guideDetailCount = guideLocales.length * guideTranslationKeys.length;
  const hubCount = guideLocales.length;
  const expectedTotal = expectedStaticCount + hubCount + guideDetailCount;
  assert.equal(entries.length, expectedTotal, `Expected ${expectedTotal} sitemap entries (84 static + ${hubCount} hubs + ${guideDetailCount} details)`);
});

test("catalog sitemap entries omit unverified content modification dates", () => {
  const catalog = sitemap().filter((entry) => !entry.url.includes("/guides"));
  assert.equal(catalog.length, 84);
  for (const entry of catalog) {
    assert.equal(entry.lastModified, undefined, entry.url);
  }
});

test("sitemap guide entries advertise exactly en, tr, x-default alternates", () => {
  const entries = sitemap();
  const guideUrls = entries
    .filter((e) => e.url.includes("/guides"))
    .map((e) => e.url);
  assert.equal(guideUrls.length, 14, "Expected 14 guide URLs in sitemap");

  for (const entry of entries.filter((e) => e.url.includes("/guides"))) {
    const alternates = entry.alternates?.languages || {};
    const keys = Object.keys(alternates).sort();
    assert.deepEqual(keys, ["en", "tr", "x-default"], `Guide ${entry.url} must have exactly en, tr, x-default alternates`);
    assert.equal(alternates["x-default"].startsWith(`${siteConfig.url}/en/guides`), true);
  }
});

test("sitemap hub entries use monthly frequency, priority 0.8, and max updatedAt of locale guides", () => {
  const entries = sitemap();
  for (const locale of guideLocales) {
    const hub = entries.find((e) => e.url === `${siteConfig.url}/${locale}/guides`);
    assert.ok(hub, `Hub entry for ${locale}/guides must exist`);
    assert.equal(hub.changeFrequency, "monthly");
    assert.equal(hub.priority, 0.8);
    const guides = getGuides(locale);
    const maxUpdatedAt = guides.reduce((max, g) => (g.updatedAt > max ? g.updatedAt : max), guides[0].updatedAt);
    assert.equal(hub.lastModified.toISOString().startsWith(maxUpdatedAt), true, `Hub lastModified must equal max updatedAt ${maxUpdatedAt}`);
  }
});

test("sitemap detail guide entries use monthly frequency, priority 0.7, and exact updatedAt", () => {
  const entries = sitemap();
  for (const locale of guideLocales) {
    for (const key of guideTranslationKeys) {
      const guides = getGuides(locale);
      const guide = guides.find((g) => g.translationKey === key);
      assert.ok(guide, `Guide ${key} for ${locale} must exist`);
      const canonicalPath = getGuideCanonicalPath(guide);
      const entry = entries.find((e) => e.url === `${siteConfig.url}${canonicalPath}`);
      assert.ok(entry, `Detail entry for ${canonicalPath} must exist`);
      assert.equal(entry.changeFrequency, "monthly");
      assert.equal(entry.priority, 0.7);
      assert.equal(entry.lastModified.toISOString().startsWith(guide.updatedAt), true, `Detail lastModified must equal updatedAt ${guide.updatedAt}`);
    }
  }
});

test("sitemap detail guide alternates exactly match getGuideAlternates with distinct EN/TR slugs", () => {
  const entries = sitemap();
  for (const key of guideTranslationKeys) {
    const alternates = getGuideAlternates(key);
    const enGuide = getGuideByTranslationKey("en", key);
    const trGuide = getGuideByTranslationKey("tr", key);
    assert.notEqual(enGuide.slug, trGuide.slug, `${key} must have distinct EN/TR slugs`);
    for (const locale of guideLocales) {
      const guide = getGuideByTranslationKey(locale, key);
      const canonicalPath = getGuideCanonicalPath(guide);
      const entry = entries.find((e) => e.url === `${siteConfig.url}${canonicalPath}`);
      assert.ok(entry, `Detail entry for ${canonicalPath} must exist`);
      assert.deepEqual(
        entry.alternates.languages,
        alternates,
        `${canonicalPath} alternates must equal getGuideAlternates("${key}")`,
      );
    }
  }
});

test("sitemap detail guide alternates fail when EN slug is used for TR entry", () => {
  const entries = sitemap();
  for (const key of guideTranslationKeys) {
    const enGuide = getGuideByTranslationKey("en", key);
    const trGuide = getGuideByTranslationKey("tr", key);
    const trCanonicalPath = getGuideCanonicalPath(trGuide);
    const trEntry = entries.find((e) => e.url === `${siteConfig.url}${trCanonicalPath}`);
    assert.ok(trEntry, `TR detail entry for ${trCanonicalPath} must exist`);
    const wrongAlternate = `https://sismosmart.com/tr/guides/${enGuide.slug}`;
    assert.notEqual(
      trEntry.alternates.languages.tr,
      wrongAlternate,
      `TR alternate for ${trCanonicalPath} must NOT use EN slug "${enGuide.slug}"`,
    );
  }
});

test("product and building-monitoring guides lead to the indexed technical MEMS guides", async () => {
  const productComponent = await read("src/components/localized-pages/product-page.tsx");
  assert.match(productComponent, /"mems-accelerometers-seismic-monitoring"/);
  assert.match(productComponent, /<GuideLinks/);
  for (const locale of guideLocales) {
    const general = getGuideByTranslationKey(locale, "building-seismic-monitoring-device");
    const technical = getGuideByTranslationKey(locale, "mems-accelerometers-seismic-monitoring");
    assert.ok(general.relatedGuides.includes(technical.translationKey), locale + " related technical guide");
    assert.equal(general.updatedAt, "2027-01-02");
    assert.ok(general.references.some((reference) =>
      reference.url === "https://www.usgs.gov/programs/earthquake-hazards/science/earthquake-early-warning-overview"
    ), locale + " primary early-warning reference");
    assert.ok(general.sections.some((section) =>
      section.paragraphs?.some((paragraph) => paragraph.includes(
        locale === "en" ? "after the rupture begins" : "kırılma başladıktan sonra"
      ))
    ), locale + " early warning after rupture, not prediction");
    assert.ok(general.sections.some((section) =>
      section.heading.includes(locale === "en" ? "accelerometer" : "ivmeölçer")
    ), locale + " factual sensor-selection section");
    const technicalCanonical = `${siteConfig.url}${getGuideCanonicalPath(technical)}`;
    assert.ok(sitemap().some((entry) => entry.url === technicalCanonical), technicalCanonical);
  }
  for (const locale of ["es", "id", "pt", "it"]) {
    assert.ok(!sitemap().some((entry) => entry.url.includes(`/${locale}/guides/`)));
  }
});

test("sitemap does not contain unsupported locale guide URLs", () => {
  const entries = sitemap();
  const unsupportedLocales = ["es", "id", "pt", "it"];
  for (const entry of entries) {
    for (const locale of unsupportedLocales) {
      assert.doesNotMatch(entry.url, new RegExp(`/${locale}/guides`), `Must not contain unsupported /${locale}/guides URL`);
    }
  }
});

test("robots and manifest point at canonical public resources", () => {
  const policy = robots();
  assert.equal(policy.host, siteConfig.url);
  assert.equal(policy.sitemap, `${siteConfig.url}/sitemap.xml`);
  assert.ok(policy.rules.disallow.includes("/api/"));
  assert.equal(webManifest.start_url, "/en");
  assert.equal(webManifest.scope, "/");
});

test("private repository metadata records homepage and no-license decision", async () => {
  const packageJson = JSON.parse(await read("package.json"));
  assert.equal(packageJson.private, true);
  assert.equal(packageJson.homepage, siteConfig.url);
  assert.equal(packageJson.license, "UNLICENSED");
  assert.equal(packageJson.repository?.url, "https://github.com/sismosmart-dev/sismosmart-web.git");
  const license = await read("LICENSE");
  assert.match(license, /All rights reserved/i);
  assert.match(license, /no license is granted/i);
  assert.doesNotMatch(license, /confidential/i);
});

test("all locales expose equivalent safety and pre-launch notices", () => {
  assert.deepEqual(Object.keys(safetyNotices).sort(), [...locales].sort());
  assert.deepEqual(Object.keys(productStageNotices).sort(), [...locales].sort());
  for (const locale of locales) {
    assert.ok(safetyNotices[locale].length >= 70);
    assert.ok(productStageNotices[locale].length >= 70);
  }
});

test("public technical copy avoids unsupported absolute detection and residency claims", async () => {
  const pageSources = await Promise.all([
    read("src/lib/pages.ts"),
    ...locales.flatMap((locale) => [
      read(`src/lib/content/${locale}.ts`),
      read(`src/lib/page-content/${locale}.ts`),
      read(`src/lib/page-content/extra-pages/${locale}.ts`),
    ]),
  ]);
  const pages = pageSources.join("\n");
  assert.doesNotMatch(pages, /won't cross the threshold|Kapı çarpması ya da ayak sesi eşiği geçmez/);
  assert.doesNotMatch(pages, /AWS(?:'s|\'nin| de)? (?:Turkey|Türkiye|Turquía|Turki|Turchia|Turquia)/i);
  assert.doesNotMatch(
    pages,
    /lab-grade|laboratuvar kalites(?:inde|indeki)|quality of laboratory|qualità di laboratorio/i,
  );
  const detection = getPages("en").technology.sections.find((section) => section.title.includes("STA/LTA"));
  assert.ok(detection, "STA/LTA explanation must remain present");
  assert.match(detection.description, /rates of false or missed detections need pilot evidence before they can be treated as final/);
  assert.match(pages, /Pilot data residency is not final/);
});

test("public copy does not publish expired 2026 launch promises as current commitments", async () => {
  const pageSources = await Promise.all(
    locales.flatMap((locale) => [
      read(`src/lib/content/${locale}.ts`),
      read(`src/lib/page-content/${locale}.ts`),
      read(`src/lib/page-content/extra-pages/${locale}.ts`),
    ]),
  );
  const pages = pageSources.join("\n");

  for (const stale of [
    /Pilots start in summer 2026/i,
    /Pilotlar 2026 yazında başlıyor/i,
    /Los pilotos empiezan en verano de 2026/i,
    /Os pilotos começam no meio de 2026/i,
    /I pilota partono nell'estate 2026/i,
    /Q3 2026: five to ten pilot installations/i,
    /2026 Q3: 5-10 pilot kurulum/i,
    /Q1 2027: CE certification and first production run of 1,000 units/i,
    /2027 Q1: CE sertifikası ve ilk 1\.000 cihazın üretimi/i,
  ]) {
    assert.doesNotMatch(pages, stale);
  }
});

test("technical claims have an evidence and translation governance register", async () => {
  const claims = await read("docs/governance/technical-claims-register.md");
  for (const phrase of [
    "Claim class",
    "Evidence status",
    "Approved wording",
    "Translation rule",
    "not an emergency service",
    "pilot validation",
    "certification",
    "data residency",
  ]) {
    assert.match(claims, new RegExp(phrase, "i"));
  }
});

test("claim review distinguishes evidence-preserving corrections from stronger claims", async () => {
  const claims = await read("docs/governance/technical-claims-register.md");
  const cms = await read("docs/operations/content-api.md");
  assert.match(claims, /Routine, evidence-preserving changes/);
  assert.match(claims, /without separate human editorial approval/);
  assert.match(claims, /Material new or stronger claims/);
  assert.match(claims, /Do not treat an agent review as independent expert sign-off/);
  assert.match(claims, /Never weaken the prohibited absolutes/);
  assert.match(cms, /evidence-preserving wording corrections do not require separate human editorial\s+approval/);
});

test("browser runbook documents deterministic coverage and privacy boundaries", async () => {
  const runbook = await read("docs/operations/browser-quality.md");
  for (const phrase of [
    "Chrome Headless Shell `150.0.7871.24`",
    "loopback mock receiver",
    "serious",
    "critical",
    "duplicate DOM ID",
    "horizontal overflow",
    "synthetic",
    "three days",
    "BROWSER_QUALITY_SAFE",
  ]) {
    assert.match(runbook, new RegExp(phrase, "i"));
  }
});

test("form runtime documents proxy trust, retry, and rate-limit boundaries", async () => {
  const runtime = await read("docs/operations/form-runtime.md");
  for (const phrase of [
    "CF-Connecting-IP",
    "Passenger",
    "per-process",
    "best-effort",
    "not a hard global limit",
    "non-idempotent",
    "no automatic retry",
    "shared store",
  ]) {
    assert.match(runtime, new RegExp(phrase, "i"));
  }
});

test("maintenance ownership and configuration boundaries are documented", async () => {
  const maintenance = await read("docs/operations/maintenance-ownership.md");
  for (const phrase of [
    "Deployments",
    "DNS",
    "Cloudflare",
    "cPanel",
    "Analytics",
    "Incident response",
    "second administrator",
    "quarterly",
    "local-only",
    "CI-only",
    "runtime-only",
    "secret rotation",
  ]) {
    assert.match(maintenance, new RegExp(phrase, "i"));
  }
  const gitignore = await read(".gitignore");
  assert.match(gitignore, /^\/\.serena\/$/m);
  assert.match(gitignore, /^\/\.cache\/$/m);
});

test("private historical reports are excluded under a public retention policy", async () => {
  assert.equal(await exists("AGENT_RUN_LOG.md"), false);
  assert.equal(await exists("ANALYSIS_REPORT.md"), false);
  assert.equal(await exists("docs/archive/2026-07-initial-audit/AGENT_RUN_LOG.md"), false);
  assert.equal(await exists("docs/archive/2026-07-initial-audit/ANALYSIS_REPORT.md"), false);
  const policy = await read("docs/archive/README.md");
  assert.match(policy, /retention/i);
  assert.match(policy, /historical/i);
  assert.match(policy, /not imported into the public repository/i);
});

test("exact EN product meta title and H1 match contracts", () => {
  const pages = getPages("en");
  assert.equal(pages.product.meta.title, "Building Seismic Monitoring Device | SismoSmart");
  assert.equal(pages.product.title, "A building seismic monitoring device for homes and small buildings");
  assert.match(pages.product.meta.description, /pre-launch|pilot/i);
  assert.doesNotMatch(pages.product.meta.description, /certified|proven performance/i);
});

test("exact TR product meta title and H1 match contracts", () => {
  const pages = getPages("tr");
  assert.equal(pages.product.meta.title, "Bina Deprem Sensörü ve Sismik İzleme Cihazı | SismoSmart");
  assert.equal(pages.product.title, "Evler ve küçük binalar için sismik izleme cihazı");
  assert.match(pages.product.meta.description, /lansman öncesi/i);
  assert.doesNotMatch(pages.product.meta.description, /sertifikalı|kanıtlanmış performans/i);
});

test("EN technology metadata and H1 use natural building-motion language without repetition", () => {
  const pages = getPages("en");
  const title = pages.technology.meta.title;
  const h1 = pages.technology.title;
  const seismicTitleMatches = (title.match(/seismic monitoring/gi) || []).length;
  const seismicH1Matches = (h1.match(/seismic monitoring/gi) || []).length;
  assert.match(title, /building motion|MEMS|seismic monitoring/i);
  assert.match(h1, /building motion|MEMS|seismic monitoring/i);
  assert.ok(seismicTitleMatches <= 1);
  assert.ok(seismicH1Matches <= 1);
  assert.notEqual(title, h1);
  assert.match(pages.technology.meta.description, /pre-launch|pilot/i);
  assert.doesNotMatch(pages.technology.meta.description, /certified field performance|proven performance/i);
});

test("TR technology metadata and H1 use natural building-motion language without repetition", () => {
  const pages = getPages("tr");
  const title = pages.technology.meta.title;
  const h1 = pages.technology.title;
  const sismikTitleMatches = (title.match(/sismik izleme/gi) || []).length;
  const sismikH1Matches = (h1.match(/sismik izleme/gi) || []).length;
  assert.match(title, /bina hareket|MEMS|sismik izleme/i);
  assert.match(h1, /bina hareket|MEMS|sismik izleme/i);
  assert.ok(sismikTitleMatches <= 1);
  assert.ok(sismikH1Matches <= 1);
  assert.notEqual(title, h1);
  assert.match(pages.technology.meta.description, /lansman|pilot doğrulama/i);
  assert.doesNotMatch(pages.technology.meta.description, /sertifikalı saha performansı|kanıtlanmış performans/i);
});

test("EN how-it-works metadata and H1 describe building-motion measurement and reporting distinctly", () => {
  const pages = getPages("en");
  const howTitle = pages.howItWorks.meta.title;
  const howH1 = pages.howItWorks.title;
  const combined = `${howTitle} ${howH1}`;
  assert.match(combined, /building motion/i);
  assert.match(combined, /measur|report/i);
  assert.notEqual(howTitle, pages.product.meta.title);
  assert.notEqual(howTitle, pages.technology.meta.title);
  assert.notEqual(howH1, pages.product.title);
  assert.notEqual(howH1, pages.technology.title);
  assert.match(pages.howItWorks.meta.description, /pre-launch|pilot/i);
});

test("TR how-it-works metadata and H1 describe building-motion measurement and reporting distinctly", () => {
  const pages = getPages("tr");
  const howTitle = pages.howItWorks.meta.title;
  const howH1 = pages.howItWorks.title;
  const combined = `${howTitle} ${howH1}`;
  assert.match(combined, /bina hareket/i);
  assert.match(combined, /ölç|rapor/i);
  assert.notEqual(howTitle, pages.product.meta.title);
  assert.notEqual(howTitle, pages.technology.meta.title);
  assert.notEqual(howH1, pages.product.title);
  assert.notEqual(howH1, pages.technology.title);
  assert.match(pages.howItWorks.meta.description, /lansman|pilot/i);
});

test("ES, ID, IT, and PT commercial titles stay stable while claims metadata is validation-aware", () => {
  const expected = {
    es: {
      product: ["El dispositivo SismoSmart", "El dispositivo"],
      technology: ["Tecnología: cómo mide SismoSmart", "Qué hay dentro del dispositivo y cómo te llega el dato"],
      howItWorks: ["Cómo funciona SismoSmart", "Dispositivo, nube, app: juntos."],
    },
    id: {
      product: ["Perangkat SismoSmart", "Perangkat"],
      technology: ["Teknologi: bagaimana SismoSmart mengukur", "Apa yang ada di dalam perangkat, dan bagaimana datanya sampai ke Anda"],
      howItWorks: ["Cara kerja SismoSmart", "Perangkat, cloud, app: bersama."],
    },
    it: {
      product: ["Il dispositivo SismoSmart", "Il dispositivo"],
      technology: ["Tecnologia: come misura SismoSmart", "Cosa c'è dentro il dispositivo e come il dato arriva fino a te"],
      howItWorks: ["Come funziona SismoSmart", "Dispositivo, cloud, app: insieme."],
    },
    pt: {
      product: ["O dispositivo SismoSmart", "O dispositivo"],
      technology: ["Tecnologia: como o SismoSmart mede", "O que tem dentro do dispositivo e como o dado chega até você"],
      howItWorks: ["Como o SismoSmart funciona", "Dispositivo, cloud, app: juntos."],
    },
  };

  const validationTerms = /pre|pilot|valid|target|objetiv|meta|projeto|progett|pra-peluncuran|design/i;

  for (const [locale, snapshot] of Object.entries(expected)) {
    const pages = getPages(locale);
    for (const [pageKey, values] of Object.entries(snapshot)) {
      const [metaTitle, h1] = values;
      assert.equal(pages[pageKey].meta.title, metaTitle, locale + "/" + pageKey + " meta title changed");
      assert.equal(pages[pageKey].title, h1, locale + "/" + pageKey + " H1 changed");
      assert.match(
        pages[pageKey].meta.description,
        validationTerms,
        locale + "/" + pageKey + " meta description must expose pre-launch/validation modality",
      );
    }
  }
});

test("footer navigation appends guide link only for EN/TR", () => {
  const enFooter = getFooterNavigation("en");
  const enGuideLink = enFooter.find((item) => item.href === "/guides");
  assert.ok(enGuideLink, "EN footer must contain a guide link");
  assert.equal(enGuideLink.label, "Guides");

  const trFooter = getFooterNavigation("tr");
  const trGuideLink = trFooter.find((item) => item.href === "/guides");
  assert.ok(trGuideLink, "TR footer must contain a guide link");
  assert.equal(trGuideLink.label, "Rehberler");

  for (const locale of locales) {
    if (locale === "en" || locale === "tr") continue;
    const footer = getFooterNavigation(locale);
    const guideLink = footer.find((item) => item.href === "/guides");
    assert.equal(
      guideLink,
      undefined,
      `${locale} footer must NOT contain a guide link`,
    );
  }
});

test("primary navigation does not add a guide link for any locale", () => {
  for (const locale of locales) {
    const primary = getPrimaryNavigation(locale);
    const guideLink = primary.find((item) => item.href === "/guides");
    assert.equal(
      guideLink,
      undefined,
      `${locale} primary navigation must NOT contain a guide link`,
    );
  }
});

function extractConstStringArray(source, name) {
  const match = source.match(
    new RegExp(`const\\s+${name}[^=]*=\\s*\\[([\\s\\S]*?)\\]\\s+as const;`),
  );
  assert.ok(match, `${name} must be declared as a const array`);
  return [...match[1].matchAll(/"([^"]+)"/g)].map((entry) => entry[1]);
}

test("commercial pages use exact contextual guide translation-key sets", () => {
  assert.deepEqual(
    extractConstStringArray(
      readTextSync("src/components/localized-pages/product-page.tsx"),
      "productGuideKeys",
    ),
    [
      "building-seismic-monitoring-device",
      "earthquake-app-vs-fixed-sensor",
      "seismic-sensor-placement",
      "mems-accelerometers-seismic-monitoring",
    ],
  );
  assert.deepEqual(
    extractConstStringArray(
      readTextSync("src/components/localized-pages/info-page.tsx"),
      "technologyGuideKeys",
    ),
    [
      "mems-accelerometers-seismic-monitoring",
      "building-natural-frequency-monitoring",
    ],
  );
  assert.deepEqual(
    extractConstStringArray(
      readTextSync("src/components/localized-pages/how-it-works-page.tsx"),
      "howItWorksGuideKeys",
    ),
    [
      "measuring-building-motion-after-earthquake",
      "seismic-sensor-placement",
    ],
  );
});

test("product, technology, and how-it-works use six distinct EN/TR guide headings", () => {
  const sources = [
    readTextSync("src/lib/page-content/product-labels.ts"),
    readTextSync("src/components/localized-pages/info-page.tsx"),
    readTextSync("src/components/localized-pages/how-it-works-page.tsx"),
  ].join("\n");
  const headings = [
    "Choosing and placing a fixed building sensor",
    "Sabit bina sensörü seçimi ve yerleşimi",
    "MEMS sensing and structural response guides",
    "MEMS algılama ve yapı davranışı rehberleri",
    "From sensor placement to post-earthquake measurement",
    "Sensör yerleşiminden deprem sonrası ölçüme",
  ];
  for (const heading of headings) assert.match(sources, new RegExp(heading));
  assert.equal(new Set(headings).size, headings.length);
});

test("GuideLinks accepts all site locales but renders only supported guide locales", () => {
  const source = readTextSync("src/components/guides/guide-links.tsx");
  assert.match(source, /locale:\s*Locale/);
  assert.match(source, /isGuideLocale\(locale\)/);
  assert.match(source, /if\s*\(!isGuideLocale\(locale\)\)\s*return null/);
  assert.match(source, /getGuideByTranslationKey\(locale, key\)/);
  assert.match(source, /getGuideCanonicalPath\(guide\)/);
  assert.doesNotMatch(source, /target=["']_blank["']/);
});

test("locale-switch script maps the current guide path before generic locale substitution", () => {
  const layout = readTextSync("src/app/[locale]/(site)/layout.tsx");
  const mobile = readTextSync("src/components/mobile-navigation.tsx");
  assert.match(layout, /getGuideLocaleSwitchPathMap/);
  assert.match(layout, /guideSwitchMap\[relativePath\]/);
  assert.match(layout, /next\s*===\s*current\s*\?\s*relativePath/);
  assert.match(layout, /guideTargets\[next\]\s*\|\|\s*["']\/["']\s*\+\s*next/);
  assert.doesNotMatch(layout, /guideSwitchMap\[candidatePath\]/);
  assert.match(layout, /window\.location\.search\s*\+\s*window\.location\.hash/);
  assert.match(layout, /data-locale-switch/);
  assert.match(mobile, /data-locale-switch/);
});

function readTextSync(relativePath) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  return readFileSync(path.join(rootDir, relativePath), "utf8");
}

test("how-it-works section headings preserve pilot uncertainty in all six locales", () => {
  const source = readTextSync("src/components/localized-pages/how-it-works-page.tsx");
  const expected = {
    en: ["Planned setup and event recording", "Setup and event recording still need pilot validation.", "Local detection and post-event reporting", "Detection reliability and report completeness still need pilot validation.", "Multi-device correlation", "Cross-device confirmation is a design target; its effect on false alarms has not yet been demonstrated."],
    tr: ["Planlanan kurulum ve olay kaydı", "Kurulum ve olay kaydı henüz pilotlarda doğrulanmalı.", "Cihaz üzerinde algılama ve olay sonrası rapor", "Algılama güvenilirliği ve rapor bütünlüğü henüz pilotlarda doğrulanmalı.", "Çoklu cihaz korelasyonu", "Cihazların birbirini doğrulaması bir tasarım hedefidir; yanlış alarmlara etkisi henüz gösterilmedi."],
    es: ["Instalación y registro de eventos previstos", "La instalación y el registro de eventos aún requieren validación piloto.", "Detección local e informe posterior al evento", "La fiabilidad de la detección y la integridad del informe aún requieren validación piloto.", "Correlación entre dispositivos", "La confirmación entre dispositivos es un objetivo de diseño; su efecto en las falsas alarmas aún no se ha demostrado."],
    id: ["Rencana pemasangan dan perekaman kejadian", "Pemasangan dan perekaman kejadian masih perlu divalidasi melalui pilot.", "Deteksi lokal dan laporan pascakejadian", "Keandalan deteksi dan kelengkapan laporan masih perlu divalidasi melalui pilot.", "Korelasi antarperangkat", "Konfirmasi antarperangkat adalah target desain; pengaruhnya terhadap alarm palsu belum dibuktikan."],
    pt: ["Instalação e registro de eventos planejados", "A instalação e o registro de eventos ainda precisam de validação piloto.", "Detecção local e relatório pós-evento", "A confiabilidade da detecção e a integridade do relatório ainda precisam de validação piloto.", "Correlação entre dispositivos", "A confirmação entre dispositivos é uma meta de projeto; seu efeito sobre falsos alarmes ainda não foi demonstrado."],
    it: ["Installazione e registrazione degli eventi previste", "L'installazione e la registrazione degli eventi richiedono ancora una validazione pilota.", "Rilevamento locale e report dopo l'evento", "L'affidabilità del rilevamento e la completezza del report richiedono ancora una validazione pilota.", "Correlazione tra dispositivi", "La conferma tra dispositivi è un obiettivo di progetto; il suo effetto sui falsi allarmi non è ancora dimostrato."],
  };
  const keys = ["flowTitle", "flowDescription", "signalsTitle", "signalsDescription", "networkTitle", "networkDescription"];
  for (const [locale, values] of Object.entries(expected)) {
    const block = source.split("  " + locale + ": {")[1]?.split("\n  },")[0];
    assert.ok(block, locale);
    keys.forEach((key, index) => {
      const actual = block.match(new RegExp(key + ':\\s*"([^"]+)"'))?.[1];
      assert.equal(actual, values[index], locale + " " + key + " must retain evidence qualification");
    });
  }
  assert.deepEqual(Object.keys(expected).sort(), [...locales].sort());
});

test("technology frequency chart is illustrative and not a damage or safety diagnosis in all locales", () => {
  const source = readTextSync("src/components/localized-pages/info-page.tsx");
  const expected = {
    en: ["Natural frequency: illustrative trend", "This schematic uses example data, not actual measurements. Changes in natural frequency may provide engineers with additional evidence, but do not by themselves establish damage or safety. Device detection and interpretation still need pilot validation.", "Reference baseline", "Example event"],
    tr: ["Doğal frekans: temsili değişim", "Bu şema gerçek ölçümleri değil, örnek verileri gösterir. Doğal frekanstaki değişimler mühendislere ek kanıt sağlayabilir; ancak tek başına hasarı veya bina güvenliğini belirlemez. Cihazın algılama ve yorumlama yetenekleri henüz pilotlarda doğrulanmalı.", "Referans seviye", "Örnek olay"],
    es: ["Frecuencia natural: tendencia ilustrativa", "Este esquema utiliza datos de ejemplo, no mediciones reales. Los cambios en la frecuencia natural pueden aportar evidencia adicional a los ingenieros, pero por sí solos no determinan daños ni seguridad. La detección y la interpretación del dispositivo aún requieren validación piloto.", "Nivel de referencia", "Evento de ejemplo"],
    id: ["Frekuensi alami: tren ilustratif", "Skema ini menggunakan data contoh, bukan pengukuran nyata. Perubahan frekuensi alami dapat memberi bukti tambahan kepada insinyur, tetapi tidak dengan sendirinya menentukan kerusakan atau keamanan bangunan. Deteksi dan interpretasi perangkat masih perlu divalidasi melalui pilot.", "Garis acuan", "Contoh kejadian"],
    pt: ["Frequência natural: tendência ilustrativa", "Este esquema usa dados de exemplo, não medições reais. Alterações na frequência natural podem fornecer evidências adicionais aos engenheiros, mas não determinam, por si só, danos nem segurança. A detecção e a interpretação pelo dispositivo ainda precisam de validação piloto.", "Nível de referência", "Evento de exemplo"],
    it: ["Frequenza naturale: andamento illustrativo", "Questo schema usa dati di esempio, non misurazioni reali. Le variazioni della frequenza naturale possono fornire elementi aggiuntivi agli ingegneri, ma non determinano da sole danni o sicurezza. Il rilevamento e l'interpretazione da parte del dispositivo richiedono ancora una validazione pilota.", "Livello di riferimento", "Evento di esempio"],
  };
  const keys = ["title", "caption", "baseline", "event"];
  for (const [locale, values] of Object.entries(expected)) {
    const block = source.split("  " + locale + ": {")[1]?.split("\n  },")[0];
    assert.ok(block, locale);
    keys.forEach((key, index) => {
      const actual = block.match(new RegExp(key + ':\\s*"([^"]+)"'))?.[1];
      assert.equal(actual, values[index], locale + " " + key + " must retain chart evidence qualification");
    });
  }
  assert.deepEqual(Object.keys(expected).sort(), [...locales].sort());
  assert.match(source, /title=\{trend\.title\}/);
  const chart = readTextSync("src/components/frequency-trend.tsx");
  assert.match(chart, /aria-label=\{title\}/);
  assert.match(chart, /role="img"/);
});

test("homepage setup and device data access remain qualified design targets across all locales", () => {
  const expected = {
    en: ["Planned 100 × 100 mm wall-mounted, mains-powered device", "The design targets wall mounting, mains power, app pairing and Wi-Fi setup. Autonomous vibration recording and the features below still need pilot validation.", "Planned data flow from device to phone", "Local measurement and secure transfer when connected are design targets. Device security, reporting and long-term trend views still need pilot validation.", "Requirements for device data access and processing, including any necessary personal information, are not finalized and must be defined before pilot data collection.", "The design aims to provide motion records for qualified engineering review, not safety decisions."],
    tr: ["Planlanan 100 × 100 mm boyutunda, duvara monte edilen ve prizden beslenen cihaz", "Tasarım, duvara montajı, prizden beslemeyi, uygulamayla eşleştirmeyi ve Wi-Fi kurulumunu hedefler. Bağımsız titreşim kaydı ve aşağıdaki özellikler henüz pilotlarda doğrulanmalı.", "Cihazdan telefona planlanan veri akışı", "Yerel ölçüm ve bağlantı olduğunda güvenli veri aktarımı tasarım hedefleridir. Cihaz güvenliği, raporlama ve uzun dönem eğilim ekranları henüz pilotlarda doğrulanmalı.", "Gerekebilecek kişisel bilgiler dahil, cihaz verisine erişim ve verinin işlenmesine ilişkin gereklilikler henüz kesinleşmedi; pilot veri toplama başlamadan önce tanımlanmalı.", "Tasarım, güvenlik kararları için değil, yetkin mühendislerin incelemesi için hareket kayıtları sağlamayı hedefler."],
    es: ["Dispositivo previsto de 100 × 100 mm, fijado a la pared y alimentado desde el enchufe", "El diseño contempla el montaje en pared, la alimentación eléctrica, el emparejamiento con la app y la configuración Wi-Fi. El registro autónomo de vibraciones y las funciones siguientes aún requieren validación piloto.", "Flujo de datos previsto del dispositivo al teléfono", "La medición local y la transferencia segura cuando haya conexión son objetivos de diseño. La seguridad del dispositivo, los informes y las tendencias a largo plazo aún requieren validación piloto.", "Los requisitos de acceso y tratamiento de los datos del dispositivo, incluida cualquier información personal necesaria, aún no son definitivos y deben definirse antes de recoger datos piloto.", "El diseño busca proporcionar registros de movimiento para la revisión por ingenieros cualificados, no para tomar decisiones de seguridad."],
    id: ["Rencana perangkat 100 × 100 mm yang dipasang di dinding dan ditenagai dari stopkontak", "Desain menargetkan pemasangan di dinding, daya dari stopkontak, pemasangan melalui aplikasi, dan pengaturan Wi-Fi. Perekaman getaran secara mandiri dan fitur di bawah ini masih perlu divalidasi melalui pilot.", "Rencana alur data dari perangkat ke ponsel", "Pengukuran lokal dan pengiriman data yang aman saat koneksi tersedia adalah target desain. Keamanan perangkat, laporan, dan tampilan tren jangka panjang masih perlu divalidasi melalui pilot.", "Persyaratan akses dan pemrosesan data perangkat, termasuk informasi pribadi yang mungkin diperlukan, belum final dan harus ditetapkan sebelum pengumpulan data pilot.", "Desain bertujuan menyediakan rekaman gerakan untuk tinjauan insinyur yang berkualifikasi, bukan untuk keputusan keamanan bangunan."],
    pt: ["Dispositivo previsto de 100 × 100 mm, montado na parede e alimentado pela tomada", "O projeto prevê montagem na parede, alimentação pela tomada, pareamento pelo app e configuração do Wi-Fi. O registro autônomo de vibrações e os recursos abaixo ainda precisam de validação piloto.", "Fluxo de dados previsto do dispositivo ao celular", "A medição local e a transferência segura quando houver conexão são metas de projeto. A segurança do dispositivo, os relatórios e as tendências de longo prazo ainda precisam de validação piloto.", "Os requisitos de acesso e tratamento dos dados do dispositivo, incluindo eventuais informações pessoais necessárias, ainda não estão definidos e devem ser estabelecidos antes da coleta de dados piloto.", "O projeto busca fornecer registros de movimento para análise por engenheiros qualificados, não para decisões de segurança."],
    it: ["Dispositivo previsto da 100 × 100 mm, montato a parete e alimentato dalla presa", "Il progetto prevede il montaggio a parete, l'alimentazione dalla presa, l'associazione tramite app e la configurazione Wi-Fi. La registrazione autonoma delle vibrazioni e le funzioni seguenti richiedono ancora una validazione pilota.", "Flusso di dati previsto dal dispositivo al telefono", "La misura locale e il trasferimento sicuro quando è disponibile una connessione sono obiettivi di progetto. Sicurezza del dispositivo, report e trend a lungo termine richiedono ancora una validazione pilota.", "I requisiti di accesso e trattamento dei dati del dispositivo, incluse eventuali informazioni personali necessarie, non sono ancora definitivi e devono essere definiti prima della raccolta dei dati pilota.", "Il progetto mira a fornire registrazioni del movimento per la valutazione di ingegneri qualificati, non per decisioni sulla sicurezza."],
  };
  for (const [locale, values] of Object.entries(expected)) {
    const copy = getCopy(locale);
    assert.deepEqual([copy.hero.deviceTitle, copy.hero.deviceDescription, copy.demo.title, copy.demo.description, copy.demo.bullets[1], copy.demo.bullets[2]], values, locale + " home pilot claims");
    const markdown = renderAgentPageMarkdown(locale, "home");
    for (const phrase of [values[1], values[3], values[4], values[5]]) {
      assert.ok(markdown.includes(phrase), locale + " Markdown qualification missing");
    }
  }
  assert.deepEqual(Object.keys(expected).sort(), [...locales].sort());
});
