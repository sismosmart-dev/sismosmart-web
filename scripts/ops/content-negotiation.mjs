// Shared representation matrix. The origin policy remains strict; the public
// policy accounts for independently observed CDN behavior, not exceptions
// to dynamic-response cache safety.
export const negotiationCases = [
  ...["en", "tr", "es", "id", "pt", "it"].flatMap((locale) => [
    [`/${locale}`, "text/html, text/markdown;q=0.2", "text/html"],
    [`/${locale}`, "text/markdown, text/html;q=0.2", "text/markdown"],
  ]),
  ["/en/product", "text/html, text/markdown;q=0.2", "text/html"],
  ["/en/product", "text/markdown, text/html;q=0.2", "text/markdown"],
  ["/en/product", "text/html, text/markdown", "text/html"],
  ["/en/product", "text/html", "text/html", "HEAD"],
  ["/en/product", "text/markdown", "text/markdown", "HEAD"],
  ["/en/guides", "text/html", "text/html"],
  ["/tr/guides", "text/markdown", "text/markdown"],
  ["/en/product.md", "text/html", "text/markdown"],
  ["/en/nonexistent-cache-contract-page", "text/html", "text/html", "GET", 404],
  ["/en/nonexistent-cache-contract-page", "text/html", "text/html", "HEAD", 404],
  ["/en/nonexistent-cache-contract-page", "text/markdown", "text/html", "GET", 404],
  ["/en/nonexistent-cache-contract-page", "*/*", "text/x-component"],
  ["/images/device/sismosmart-device-front-320.webp", "image/webp", "image/webp"],
  ["/en/product", "*/*", "text/x-component"],
];

const directives = value => (value ?? "").toLowerCase().split(",").map(part => part.trim());
const staticCacheStates = new Set(["HIT", "MISS", "EXPIRED", "REVALIDATED"]);

export function checkRepresentation(response, expected, status, profile = "origin") {
  const type = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  const vary = directives(response.headers.get("vary"));
  const cache = directives(response.headers.get("cache-control"));
  if (response.status !== status || type !== expected) return "representation";
  if ((expected === "text/html" || expected === "text/x-component") &&
      (!cache.includes("no-store") || !vary.includes("rsc"))) return "html-cache-rsc";
  if (expected === "text/markdown" &&
      (!vary.includes("accept") || !cache.includes("max-age=0") || !cache.includes("must-revalidate"))) return "markdown-cache";
  if (expected === "image/webp") {
    if (cache.includes("no-store") || cache.includes("private")) return "asset-cache";
    if (profile === "origin") return cache.includes("public") ? null : "asset-cache";
    // Do not infer an actual cache hit from a TTL or a cacheable status.
    const ages = cache.filter(value => /^max-age(?:\s|=|$)/.test(value));
    const sharedAges = cache.filter(value => /^s-maxage(?:\s|=|$)/.test(value));
    if (ages.length !== 1 || !/^max-age=[1-9]\d*$/.test(ages[0]) ||
        sharedAges.length > 1 || sharedAges.some(value => !/^s-maxage=[1-9]\d*$/.test(value)) ||
        cache.some(value => /^(?:private|no-cache|no-store)(?:\s|=|$)/.test(value)) ||
        response.headers.has("set-cookie") ||
        !staticCacheStates.has(response.headers.get("cf-cache-status"))) return "asset-cache";
  } else if (profile === "public") {
    // No positive freshness lifetime or shared-cache reuse for dynamic
    // representations. A public Markdown revalidation policy is allowed.
    const state = response.headers.get("cf-cache-status");
    if (state !== "DYNAMIC" && state !== "BYPASS") return "dynamic-edge-cache";
    if (cache.some(value => /^(?:s-maxage|max-age)(?:\s|=|$)/.test(value) &&
        !/^(?:s-maxage|max-age)=0$/.test(value))) return "dynamic-edge-cache";
    if (response.headers.has("age")) return "dynamic-edge-cache";
  }
  return null;
}

export async function requestRepresentation({ baseUrl, path, accept, expected, method, fetchImpl = fetch }) {
  const isRsc = expected === "text/x-component";
  const options = {
    method,
    headers: isRsc ? { accept, rsc: "1" } : { accept },
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  };
  let response = await fetchImpl(baseUrl + path, options);
  if (response.status >= 300 && response.status < 400) {
    try {
      const location = response.headers.get("location");
      const target = location && new URL(location, baseUrl);
      if (!isRsc || !target || target.origin !== new URL(baseUrl).origin ||
          target.pathname !== path || !target.searchParams.has("_rsc") ||
          target.username || target.password) throw new Error("redirect");
      await response.body?.cancel();
      response = await fetchImpl(target, options);
      if (response.status >= 300 && response.status < 400) {
        await response.body?.cancel();
        throw new Error("redirect");
      }
    } catch {
      await response.body?.cancel().catch(() => undefined);
      throw new Error("redirect");
    }
  }
  return response;
}
