import assert from "node:assert/strict";
import test from "node:test";
import { checkRepresentation, negotiationCases, requestRepresentation } from "../scripts/ops/content-negotiation.mjs";
import { checkRecoveryMarkup, runPublicDelivery } from "../scripts/ops/public-delivery.mjs";

const locales = ["en", "tr", "es", "id", "pt", "it"];
const beacon = `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js/v123" integrity="sha512-YWJjZA==" data-cf-beacon='{"version":"fixture"}' crossorigin="anonymous"></script>`;
const markup = (locale, script = "") => {
  const links = [locale, ...locales.filter(value => value !== locale)]
    .map(value => '<a href="/' + value + '" hreflang="' + value + '" lang="' + value + '">Home</a>').join("");
  return '<!doctype html><html lang="' + locale + '"><head><meta name="robots" content="noindex, nofollow"></head><body><main id="content"><h1>Not found</h1>' + links + '</main>' + script + '</body></html>';
};
const fixture = (type, status = 200, extra = {}, body = null) => new Response(body, {
  status, headers: {
    "content-type": type,
    "cache-control": type === "text/markdown" ? "public, max-age=0, must-revalidate" :
      type === "image/webp" ? "max-age=14400" : "private, no-store, max-age=0",
    "vary": "Accept, RSC",
    "cf-cache-status": type === "image/webp" ? "HIT" : "DYNAMIC",
    ...extra,
  },
});

test("origin and public asset profiles differ only on deliberate CDN evidence", () => {
  const image = fixture("image/webp");
  assert.equal(checkRepresentation(image, "image/webp", 200), "asset-cache");
  assert.equal(checkRepresentation(image, "image/webp", 200, "public"), null);
  assert.equal(checkRepresentation(fixture("image/webp", 200, { "cache-control": "public, max-age=60" }), "image/webp", 200), null);
  for (const cache of ["no-store, max-age=60", "private, max-age=60", "no-cache, max-age=60",
    "max-age=0", "max-age=60, max-age=0", "max-age=60, s-maxage=0",
    'max-age=60, private ="field"', "max-age=abc"]) {
    assert.equal(checkRepresentation(fixture("image/webp", 200, { "cache-control": cache }), "image/webp", 200, "public"), "asset-cache", cache);
  }
  for (const state of ["BYPASS", "DYNAMIC", "STALE", "UNKNOWN", ""]) {
    assert.equal(checkRepresentation(fixture("image/webp", 200, { "cf-cache-status": state }), "image/webp", 200, "public"), "asset-cache", state);
  }
  assert.equal(checkRepresentation(fixture("image/webp", 200, { "set-cookie": "fixture=1" }), "image/webp", 200, "public"), "asset-cache");
  assert.equal(checkRepresentation(fixture("image/webp", 200, { "cf-cache-status": "MISS" }), "image/webp", 200, "public"), null);
});

test("public profile rejects dynamic cache reuse without weakening origin requirements", () => {
  for (const type of ["text/html", "text/x-component", "text/markdown"]) {
    assert.equal(checkRepresentation(fixture(type), type, 200, "public"), null);
    for (const extra of [
      { "cf-cache-status": "HIT" }, { "cf-cache-status": "STALE" },
      { age: "0" }, { "cache-control": "no-store, max-age=60, must-revalidate, max-age=0" },
    ]) assert.ok(checkRepresentation(fixture(type, 200, extra), type, 200, "public"), JSON.stringify(extra));
  }
  assert.equal(checkRepresentation(fixture("text/html", 404, { vary: "Accept" }), "text/html", 404), "html-cache-rsc");
  assert.equal(checkRepresentation(fixture("text/markdown", 200, { vary: "RSC" }), "text/markdown", 200), "markdown-cache");
  assert.equal(checkRepresentation(fixture("text/html", 200), "text/html", 404, "public"), "representation");
});

test("controlled recovery markup allows only the optional known beacon and locale-first links", () => {
  for (const locale of locales) {
    assert.equal(checkRecoveryMarkup(markup(locale), locale), null);
    assert.equal(checkRecoveryMarkup(markup(locale, beacon), locale), null);
    assert.equal(checkRecoveryMarkup(markup(locale, beacon.replace("</script>", "</SCRIPT \t>")), locale), null);
  }
  for (const script of [
    "<script>alert(1)</script>", beacon + beacon,
    beacon.replace("</script>", "</script malformed>"),
    beacon.replace("</script>", "</script/>"),
    beacon.replace("</script>", "unexpected</script >"),
    "<script>unexpected</script malformed>",
    beacon.replace("static.cloudflareinsights.com", "example.com"),
    beacon.replace(" crossorigin=", ' onload="bad" crossorigin='),
    beacon.replace(" integrity=", ' src="https://example.com/x.js" integrity='),
    beacon.replace(" integrity=", ' unknown="x" integrity='),
    beacon.replace(/ integrity="[^"]+"/, ""),
  ]) assert.equal(checkRecoveryMarkup(markup("tr", script), "tr"), "recovery-script");
  assert.equal(checkRecoveryMarkup(markup("en"), "tr"), "recovery-markup");
  assert.equal(checkRecoveryMarkup(markup("tr").replace('href="/en"', 'href="/es"'), "tr"), "recovery-links");
});

test("only one same-origin RSC cache-key redirect is allowed", async () => {
  const baseUrl = "https://sismosmart.com";
  const path = "/en/product";
  const opts = { baseUrl, path, accept: "*/*", expected: "text/x-component", method: "GET" };
  for (const location of ["https://example.com/en/product?_rsc=x", "/tr?_rsc=x", "/en/product", "https://user:pass@sismosmart.com/en/product?_rsc=x"]) {
    let calls = 0;
    await assert.rejects(requestRepresentation({ ...opts, fetchImpl: async () => {
      calls++;
      return new Response(null, { status: 307, headers: { location } });
    } }), /redirect/);
    assert.equal(calls, 1);
  }
  let calls = 0;
  const response = await requestRepresentation({ ...opts, fetchImpl: async (url, options) => {
    calls++;
    assert.equal(options.redirect, "manual");
    assert.equal(options.headers.rsc, "1");
    assert.equal(new URL(url).origin, baseUrl);
    return calls === 1 ? new Response(null, { status: 307, headers: { location: path + "?_rsc=x" } }) : fixture("text/x-component");
  } });
  assert.equal(response.status, 200);
  assert.equal(calls, 2);
  await assert.rejects(requestRepresentation({ ...opts, fetchImpl: async () =>
    new Response(null, { status: 307, headers: { location: path + "?_rsc=x" } }) }), /redirect/);
  await assert.rejects(requestRepresentation({ ...opts, expected: "text/html", fetchImpl: async () =>
    new Response(null, { status: 307, headers: { location: path + "?_rsc=x" } }) }), /redirect/);
});

const securityHeaders = {
  "content-security-policy": "default-src 'self'",
  "x-frame-options": "DENY", "x-content-type-options": "nosniff",
  "strict-transport-security": "max-age=63072000",
  "permissions-policy": "camera=()",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-robots-tag": "noindex, nofollow",
};
function publicFixture() {
  let index = 0;
  return (url, options) => {
    const parsed = new URL(url);
    assert.equal(parsed.origin, "https://sismosmart.com");
    assert.ok(["GET", "HEAD"].includes(options.method));
    assert.deepEqual(Object.keys(options.headers).sort(), options.headers.rsc ? ["accept", "rsc"] : ["accept"]);
    assert.equal(options.redirect, "manual");
    if (index < negotiationCases.length) {
      const [path, accept, type, method = "GET", status = 200] = negotiationCases[index++];
      assert.equal(parsed.pathname, path);
      assert.equal(options.headers.accept, accept);
      assert.equal(options.method, method);
      return fixture(type, status);
    }
    index++;
    const locale = locales.includes(parsed.pathname.split("/")[1]) ? parsed.pathname.split("/")[1] : "en";
    return fixture("text/html", 404, securityHeaders, options.method === "HEAD" ? null : markup(locale, beacon));
  };
}

test("public command checks all fixed routes with no credentials or write requests", async () => {
  const logs = [];
  const result = await runPublicDelivery({ fetchImpl: publicFixture(), log: line => logs.push(line) });
  assert.deepEqual(result, { ok: true, checked: negotiationCases.length + 18, failed: [] });
  assert.deepEqual(logs, ["PUBLIC_DELIVERY ok=true checked=44 failed=0"]);
});

test("public command aggregates failures and bounds body capture and logs", async () => {
  const logs = [];
  const base = publicFixture();
  let calls = 0;
  const result = await runPublicDelivery({
    fetchImpl: (url, options) => {
      const response = base(url, options);
      calls++;
      if (calls === 1) return fixture("text/html", 503, { "secret-header": "PRIVATE-HEADER" }, "PRIVATE-BODY");
      if (calls === 2) throw new Error("PRIVATE-ERROR");
      if (calls === negotiationCases.length + 1) return fixture("text/html", 404, securityHeaders, "x".repeat(65537));
      if (calls === negotiationCases.length + 2) return fixture("text/html", 404, securityHeaders, "PRIVATE-HEAD");
      if (calls === negotiationCases.length + 3) return fixture("text/html", 404, { ...securityHeaders, "x-frame-options": "SAMEORIGIN" }, markup("tr"));
      return response;
    }, log: line => logs.push(line),
  });
  assert.equal(result.ok, false);
  assert.equal(result.checked, 44);
  assert.equal(calls, 44);
  assert.deepEqual(result.failed.map(x => x.failure), ["representation", "request-failed", "body-limit", "head-body", "recovery-headers"]);
  assert.doesNotMatch(logs.join("\n"), /PRIVATE/);
});
