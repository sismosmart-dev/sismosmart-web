import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { NextRequest } from "next/server.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const proxyPath = path.join(rootDir, "src/proxy.ts");

async function loadProxy() {
  assert.equal(fs.existsSync(proxyPath), true, "src/proxy.ts must exist");
  return import(pathToFileURL(proxyPath).href);
}

function rewritePath(response) {
  const value = response.headers.get("x-middleware-rewrite");
  return value ? new URL(value).pathname : null;
}

test("direct same-path Markdown mirrors rewrite to the internal renderer", async () => {
  const { proxy } = await loadProxy();
  for (const [pathname, expected] of [
    ["/en.md", "/markdown/en/home"],
    ["/en/product.md", "/markdown/en/product"],
    ["/tr/glossary.md", "/markdown/tr/glossary"],
  ]) {
    const response = proxy(new NextRequest(`https://sismosmart.com${pathname}`));
    assert.equal(rewritePath(response), expected);
  }
});

test("explicit Markdown Accept requests negotiate the same public resource", async () => {
  const { proxy } = await loadProxy();
  for (const [pathname, expected] of [
    ["/en", "/markdown/en/home"],
    ["/en/contact", "/markdown/en/contact"],
  ]) {
    const response = proxy(
      new NextRequest(`https://sismosmart.com${pathname}`, {
        headers: { Accept: "text/markdown" },
      }),
    );
    assert.equal(rewritePath(response), expected);
  }
});

test("nested guide hub and detail Markdown paths rewrite before legacy fallback", async () => {
  const { proxy } = await loadProxy();
  for (const [pathname, expected] of [
    ["/en/guides", "/markdown/guides/en"],
    ["/tr/guides", "/markdown/guides/tr"],
    ["/en/guides/building-seismic-monitoring-device", "/markdown/guides/en/building-seismic-monitoring-device"],
    ["/tr/guides/bina-deprem-sensoru-sismik-izleme", "/markdown/guides/tr/bina-deprem-sensoru-sismik-izleme"],
  ]) {
    const response = proxy(
      new NextRequest(`https://sismosmart.com${pathname}`, {
        headers: { Accept: "text/markdown" },
      }),
    );
    assert.equal(rewritePath(response), expected, `Expected rewrite ${pathname} -> ${expected}`);
  }
});

test("guide detail direct Markdown path rewrites correctly", async () => {
  const { proxy } = await loadProxy();
  for (const [pathname, expected] of [
    ["/en/guides/building-seismic-monitoring-device.md", "/markdown/guides/en/building-seismic-monitoring-device"],
    ["/tr/guides/bina-deprem-sensoru-sismik-izleme.md", "/markdown/guides/tr/bina-deprem-sensoru-sismik-izleme"],
  ]) {
    const response = proxy(new NextRequest(`https://sismosmart.com${pathname}`));
    assert.equal(rewritePath(response), expected, `Expected rewrite ${pathname} -> ${expected}`);
  }
});

test("direct hub Markdown path rewrites correctly for both locales", async () => {
  const { proxy } = await loadProxy();
  for (const [pathname, expected] of [
    ["/en/guides.md", "/markdown/guides/en"],
    ["/tr/guides.md", "/markdown/guides/tr"],
  ]) {
    const response = proxy(new NextRequest(`https://sismosmart.com${pathname}`));
    assert.equal(rewritePath(response), expected, `Expected rewrite ${pathname} -> ${expected}`);
  }
});

test("proxy does not rewrite unsupported guide locales for direct .md paths", async () => {
  const { proxy } = await loadProxy();
  for (const locale of ["es", "id", "pt", "it"]) {
    const response = proxy(
      new NextRequest(`https://sismosmart.com/${locale}/guides.md`),
    );
    assert.equal(rewritePath(response), null, `Should not rewrite /${locale}/guides.md`);
  }
});

test("proxy does not rewrite unsupported guide locales for detail .md paths", async () => {
  const { proxy } = await loadProxy();
  for (const locale of ["es", "id", "pt", "it"]) {
    const response = proxy(
      new NextRequest(`https://sismosmart.com/${locale}/guides/building-seismic-monitoring-device.md`),
    );
    assert.equal(rewritePath(response), null, `Should not rewrite /${locale}/guides/detail.md`);
  }
});

test("proxy does not rewrite nested guide paths without .md", async () => {
  const { proxy } = await loadProxy();
  for (const path of [
    "/en/guides/building-seismic-monitoring-device/extra",
    "/en/guides/building-seismic-monitoring-device/extra.md",
  ]) {
    const response = proxy(
      new NextRequest(`https://sismosmart.com${path}`, {
        headers: { Accept: "text/markdown" },
      }),
    );
    assert.equal(rewritePath(response), null, `Should not rewrite ${path}`);
  }
});

test("proxy passes through POST requests to guide paths", async () => {
  const { proxy } = await loadProxy();
  const response = proxy(
    new NextRequest("https://sismosmart.com/en/guides", {
      method: "POST",
      headers: { Accept: "text/markdown" },
    }),
  );
  assert.equal(rewritePath(response), null, "POST should not rewrite");
});

test("proxy does not rewrite unknown guide slugs", async () => {
  const { proxy } = await loadProxy();
  const response = proxy(
    new NextRequest("https://sismosmart.com/en/guides/nonexistent-slug", {
      headers: { Accept: "text/markdown" },
    }),
  );
  assert.equal(rewritePath(response), null);
  assert.equal(response.headers.get("x-middleware-next"), "1");
});

test("proxy does not rewrite unsupported guide locales", async () => {
  const { proxy } = await loadProxy();
  for (const locale of ["es", "id", "pt", "it"]) {
    const response = proxy(
      new NextRequest(`https://sismosmart.com/${locale}/guides`, {
        headers: { Accept: "text/markdown" },
      }),
    );
    assert.equal(rewritePath(response), null, `Should not rewrite /${locale}/guides`);
  }
});

test("proxy resolves guide hub before legacy markdown fallback", async () => {
  const { proxy } = await loadProxy();
  const response = proxy(
    new NextRequest("https://sismosmart.com/en/guides", {
      headers: { Accept: "text/markdown" },
    }),
  );
  assert.equal(rewritePath(response), "/markdown/guides/en", "Guide hub must resolve to /markdown/guides/en");
});

test("proxy resolves guide detail before legacy markdown fallback", async () => {
  const { proxy } = await loadProxy();
  const response = proxy(
    new NextRequest("https://sismosmart.com/en/guides/building-seismic-monitoring-device", {
      headers: { Accept: "text/markdown" },
    }),
  );
  assert.equal(rewritePath(response), "/markdown/guides/en/building-seismic-monitoring-device", "Guide detail must resolve before legacy fallback");
});

test("proxy rejects Accept headers where text/markdown q is zero or negative", async () => {
  const { proxy } = await loadProxy();
  for (const accept of [
    "text/markdown;q=0",
    "text/markdown;q=0.0",
    "text/markdown;q=0.00",
    "text/markdown;q=0.000",
    "text/markdown;q=0.0000",
    "text/markdown;q=-1",
    "text/markdown;q=NaN",
    "text/markdown;q=Infinity",
    "text/markdown;q=",
  ]) {
    const response = proxy(
      new NextRequest("https://sismosmart.com/en/product", {
        headers: { Accept: accept },
      }),
    );
    assert.equal(rewritePath(response), null, `Should not rewrite for Accept: ${accept}`);
  }
});

test("proxy accepts Accept headers with positive finite q values", async () => {
  const { proxy } = await loadProxy();
  for (const accept of [
    "text/markdown;q=1",
    "text/markdown;q=1.0",
    "text/markdown;q=0.5",
    "text/markdown;q=0.1",
    "text/markdown;q=0.01",
    "text/markdown;q=0.001",
    "text/markdown;q=0.0001",
  ]) {
    const response = proxy(
      new NextRequest("https://sismosmart.com/en/product", {
        headers: { Accept: accept },
      }),
    );
    assert.notEqual(rewritePath(response), null, `Should rewrite for Accept: ${accept}`);
  }
});

test("HEAD requests negotiate Markdown while ordinary browser and unsafe requests pass through", async () => {
  const { proxy } = await loadProxy();
  const head = proxy(
    new NextRequest("https://sismosmart.com/en/product", {
      method: "HEAD",
      headers: { Accept: "text/markdown, text/plain;q=0.9" },
    }),
  );
  assert.equal(rewritePath(head), "/markdown/en/product");

  for (const request of [
    new NextRequest("https://sismosmart.com/en/product", {
      headers: { Accept: "text/html,application/xhtml+xml" },
    }),
    new NextRequest("https://sismosmart.com/en/product", {
      headers: { Accept: "*/*" },
    }),
    new NextRequest("https://sismosmart.com/api/contact", {
      headers: { Accept: "text/markdown" },
    }),
    new NextRequest("https://sismosmart.com/_next/static/chunk.js", {
      headers: { Accept: "text/markdown" },
    }),
    new NextRequest("https://sismosmart.com/en/contact", {
      method: "POST",
      headers: { Accept: "text/markdown" },
    }),
    new NextRequest("https://sismosmart.com/en/missing.md"),
  ]) {
    const response = proxy(request);
    assert.equal(rewritePath(response), null);
    assert.equal(response.headers.get("x-middleware-next"), "1");
  }
});

test("explicit Markdown must outrank the client's effective HTML preference", async () => {
  const { proxy } = await loadProxy();
  for (const [accept, expected] of [
    ["text/html, text/markdown;q=0.2", null],
    ["text/markdown, text/html", null],
    ["text/markdown;q=0.7, text/html;q=0.4", "/markdown/en/product"],
    ["text/markdown;q=0.7, text/*;q=0.8", null],
    ["text/markdown;q=0.7, */*;q=0.8, text/html;q=0.4", "/markdown/en/product"],
    ["text/markdown;q=0.5, */*;q=0.5", null],
    ["text/markdown;q=1.1", null],
    ["text/markdown;q=0x1", null],
    ["text/markdown;q=1e0", null],
    ["text/markdown;q=0.5=1", null],
    ["text/markdown;q=0, text/*;q=1", null],
    ["text/*", null],
    ["text/markdown;q=0.4, text/html;q=0", "/markdown/en/product"],
  ]) {
    const response = proxy(new NextRequest("https://sismosmart.com/en/product", { headers: { Accept: accept } }));
    assert.equal(rewritePath(response), expected, accept);
  }
});

test("direct Markdown URLs stay Markdown regardless of HTML preference", async () => {
  const { proxy } = await loadProxy();
  const response = proxy(new NextRequest("https://sismosmart.com/en/product.md", {
    headers: { Accept: "text/html, text/markdown;q=0" },
  }));
  assert.equal(rewritePath(response), "/markdown/en/product");
});


test("HTML recovery guards preserve every supported page and guide route", async () => {
  const { proxy } = await loadProxy();
  const { locales } = await import("../src/lib/site.ts");
  const { staticPageKeys, routeSegments } = await import("../src/lib/pages.ts");
  const { guideLocales } = await import("../src/lib/guides/types.ts");
  const { getGuides } = await import("../src/lib/guides/catalog.ts");
  const paths = [
    ...locales.flatMap(locale => ["/" + locale, ...staticPageKeys.map(key => "/" + locale + routeSegments[key])]),
    ...guideLocales.flatMap(locale => ["/" + locale + "/guides", ...getGuides(locale).map(guide => "/" + locale + "/guides/" + guide.slug)]),
    "/", "/api/contact", "/openapi.json", "/robots.txt", "/llms.txt",
    "/images/icons/favicon.ico", "/tr/product.webp", "/tr/nonexistent/deep", "/markdown/tr/product",
    "/en/%70roduct", "/en/%67uides/building-seismic-monitoring-device",
  ];
  for (const pathname of paths) {
    const response = proxy(new NextRequest("https://sismosmart.com" + pathname, { headers: { Accept: "text/html" } }));
    assert.equal(response.headers.get("x-middleware-next"), "1", pathname);
  }
});

test("invalid HTML routes return localized script-free recovery with a real 404", async () => {
  const { proxy } = await loadProxy();
  const { locales } = await import("../src/lib/site.ts");
  const { getLayoutChromeLabels } = await import("../src/lib/pages.ts");
  for (const [pathname, locale] of [
    ["/zz", "en"], ["/TR", "en"], ["/tr/nonexistent", "tr"],
    ["/en/guides/nonexistent", "en"], ["/en/%67uides/nonexistent", "en"],
    ...locales.map(locale => ["/" + locale + "/nonexistent", locale]),
    ...["es", "id", "pt", "it"].map(locale => ["/" + locale + "/guides", locale]),
  ]) {
    const response = proxy(new NextRequest("https://sismosmart.com" + pathname, { headers: { Accept: "text/html" } }));
    assert.equal(response.status, 404, pathname);
    assert.equal(response.headers.get("content-type"), "text/html; charset=utf-8");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
    const vary = response.headers.get("vary").toLowerCase().split(",").map(value => value.trim());
    assert.ok(vary.includes("accept") && vary.includes("rsc"));
    const body = await response.text();
    assert.ok(body.includes('<html lang="' + locale + '">'), pathname);
    assert.ok(body.includes(getLayoutChromeLabels(locale).notFoundTitle), pathname);
    assert.ok(body.includes('<a href="/' + locale + '" hreflang="' + locale + '" lang="' + locale + '">'), pathname);
    assert.equal((body.match(/<a href=/g) || []).length, 6, pathname);
    assert.doesNotMatch(body, /<script|__next_error__/);
  }
});

test("404 response does not reflect the request path or query; HEAD has no body", async () => {
  const { proxy } = await loadProxy();
  const url = "https://sismosmart.com/tr/unique-injection-probe?next=%3Cscript%3E";
  const get = proxy(new NextRequest(url, { headers: { Accept: "text/html" } }));
  assert.equal(get.status, 404);
  assert.doesNotMatch(await get.text(), /unique-injection-probe|%3Cscript|<script/);
  const head = proxy(new NextRequest(url, { method: "HEAD", headers: { Accept: "text/html" } }));
  assert.equal(head.status, 404);
  assert.equal(await head.text(), "");
  for (const request of [
    new NextRequest(url, { method: "POST" }),
    new NextRequest(url),
    new NextRequest(url, { headers: { Accept: "*/*" } }),
    new NextRequest(url, { headers: { Accept: "text/html;q=0, */*" } }),
    new NextRequest(url, { headers: { Accept: "*/*", RSC: "1" } }),
    new NextRequest(url, { headers: { Accept: "text/html", RSC: "1" } }),
    new NextRequest(url, { headers: { Accept: "text/markdown" } }),
    new NextRequest("https://sismosmart.com/tr/nonexistent.md"),
  ]) {
    assert.equal(proxy(request).headers.get("x-middleware-next"), "1");
  }
});
