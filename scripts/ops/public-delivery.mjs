import { pathToFileURL } from "node:url";
import { checkRepresentation, negotiationCases, requestRepresentation } from "./content-negotiation.mjs";

const PUBLIC_BASE_URL = "https://sismosmart.com";
const locales = ["en", "tr", "es", "id", "pt", "it"];
const recoveryCases = [
  ...locales.map(locale => ["/" + locale + "/nonexistent", locale]),
  ["/zz", "en"], ["/en/guides/nonexistent", "en"], ["/es/guides", "es"],
];
const MAX_RECOVERY_BYTES = 64 * 1024;

async function readBounded(response) {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > MAX_RECOVERY_BYTES) throw new Error("body-limit");
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

// This is a deliberately narrow check of our controlled recovery markup,
// not a general HTML parser, DOM accessibility audit or script security proof.
export function checkRecoveryMarkup(html, locale) {
  if (!html.includes('<html lang="' + locale + '">') ||
      !html.includes('<meta name="robots" content="noindex, nofollow">') ||
      !/<main id="content">[\s\S]*?<h1>[^<]+<\/h1>/.test(html)) return "recovery-markup";
  const links = [...html.matchAll(/<a href="\/([a-z]{2})" hreflang="([a-z]{2})" lang="([a-z]{2})">[^<]+<\/a>/g)];
  if (links.length !== 6 || links[0][1] !== locale ||
      links.some(link => link[1] !== link[2] || link[1] !== link[3]) ||
      links.map(link => link[1]).sort().join(",") !== "en,es,id,it,pt,tr") return "recovery-links";
  // Accept zero scripts, or exactly one empty external Cloudflare analytics
  // tag. Do not whitelist arbitrary scripts or infer consent from its presence.
  const starts = [...html.matchAll(/<script\b/gi)];
  // Recognize browser-tolerated closing-tag variants as well, then reject
  // malformed closings and any nonempty body rather than filtering them out.
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b([^>]*)>/gi)];
  if (starts.length !== scripts.length || scripts.length > 1) return "recovery-script";
  if (scripts.length) {
    if (scripts[0][2].trim() || scripts[0][3].trim()) return "recovery-script";
    const attrs = new Map();
    // Consume the complete controlled attribute list, rejecting duplicate,
    // unknown, unquoted-valued or partially parsed attributes.
    const allowed = new Set(["src", "type", "defer", "async", "integrity", "data-cf-beacon", "crossorigin"]);
    let remaining = scripts[0][1].trimEnd();
    while (remaining.length) {
      const match = /^\s+([a-z][a-z-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/i.exec(remaining);
      if (!match) return "recovery-script";
      const name = match[1].toLowerCase();
      const value = match[2] ?? match[3] ?? null;
      if (!allowed.has(name) || attrs.has(name)) return "recovery-script";
      attrs.set(name, value);
      remaining = remaining.slice(match[0].length);
    }
    if (!/^https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js(?:\/[A-Za-z0-9]+)?$/.test(attrs.get("src") ?? "") ||
        !attrs.get("data-cf-beacon") ||
        !/^sha(?:256|384|512)-[A-Za-z0-9+/=]+$/.test(attrs.get("integrity") ?? "") ||
        (attrs.has("type") && !["module", "text/javascript"].includes(attrs.get("type"))) ||
        (attrs.has("crossorigin") && ![null, "", "anonymous"].includes(attrs.get("crossorigin")))) return "recovery-script";
  }
  return null;
}

function checkRecoveryHeaders(response) {
  const h = response.headers;
  if (!h.get("content-security-policy") || h.get("x-frame-options") !== "DENY" ||
      h.get("x-content-type-options") !== "nosniff" || !h.get("strict-transport-security") ||
      !h.get("permissions-policy") || h.get("referrer-policy") !== "strict-origin-when-cross-origin" ||
      h.get("x-robots-tag") !== "noindex, nofollow" ||
      !h.get("vary")?.toLowerCase().split(",").some(value => value.trim() === "accept")) return "recovery-headers";
  return null;
}

export async function runPublicDelivery({ fetchImpl = fetch, log = console.log } = {}) {
  const results = [];
  async function run(key, path, accept, expected, method, status, locale) {
    let response;
    let failure;
    try {
      response = await requestRepresentation({ baseUrl: PUBLIC_BASE_URL, path, accept, expected, method, fetchImpl });
      failure = checkRepresentation(response, expected, status, "public");
      if (!failure && locale) {
        failure = checkRecoveryHeaders(response);
        if (!failure && method === "GET") failure = checkRecoveryMarkup(await readBounded(response), locale);
        if (!failure && method === "HEAD" && response.body !== null) failure = "head-body";
      }
    } catch (error) {
      failure = error?.message === "redirect" ? "redirect" :
        error?.message === "body-limit" ? "body-limit" : "request-failed";
    } finally {
      await response?.body?.cancel().catch(() => undefined);
    }
    results.push({ key, path, method, ok: !failure, ...(failure ? { failure } : {}) });
  }
  for (const [index, [path, accept, expected, method = "GET", status = 200]] of negotiationCases.entries()) {
    await run("representation-" + (index + 1), path, accept, expected, method, status);
  }
  for (const [index, [path, locale]] of recoveryCases.entries()) {
    for (const method of ["GET", "HEAD"]) {
      await run("recovery-" + (index + 1) + "-" + method.toLowerCase(),
        path, "text/html", "text/html", method, 404, locale);
    }
  }
  const failed = results.filter(result => !result.ok);
  const summary = { ok: failed.length === 0, checked: results.length, failed };
  // Fixed case identifiers and allowlisted failure classes only.
  log("PUBLIC_DELIVERY ok=" + summary.ok + " checked=" + summary.checked + " failed=" + failed.length);
  for (const result of failed) log("PUBLIC_DELIVERY_FAILED key=" + result.key + " method=" + result.method + " path=" + result.path + " reason=" + result.failure);
  return summary;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runPublicDelivery().then(result => {
    if (!result.ok) process.exitCode = 1;
  }).catch(() => {
    console.error("PUBLIC_DELIVERY error=probe-failed");
    process.exitCode = 1;
  });
}
