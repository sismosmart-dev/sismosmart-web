import { withBasePath } from "@/lib/base-path";
import { getLayoutChromeLabels, resolveStaticPageKey } from "@/lib/pages";
import { defaultLocale, isLocale, locales, siteConfig, type Locale } from "@/lib/site";
import { resolveDetailParams, resolveHubLocale } from "@/lib/guides/routing";

// Only locale-shaped HTML routes that the dynamic page segments can match.
// Leave assets, Markdown mirrors, API paths and unmatched route shapes alone.
export function resolveInvalidPageLocale(pathname: string): Locale | null {
  const match = /^\/([a-zA-Z]{2})(?:\/([^/]+))?(?:\/([^/]+))?\/?$/.exec(pathname);
  if (!match) return null;
  const [, candidate, rawPage, rawSlug] = match;
  let page: string | undefined;
  let slug: string | undefined;
  try {
    page = rawPage && decodeURIComponent(rawPage);
    slug = rawSlug && decodeURIComponent(rawSlug);
  } catch {
    return null;
  }
  if (slug && page !== "guides") return null;
  if ([page, slug].some(segment => segment && /[.\/\\]/.test(segment))) return null;
  if (!isLocale(candidate)) return defaultLocale;
  if (!page) return null;
  if (page === "research" && !slug) return null;
  if (page === "guides") {
    return (slug ? resolveDetailParams(candidate, slug) : resolveHubLocale(candidate)) ? null : candidate;
  }
  return resolveStaticPageKey(page) ? null : candidate;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]!);
}

// A self-contained document avoids a streaming error shell or an additional
// request. Copy and destinations come from the same locale source as the
// regular not-found component. Never interpolate the requested URL.
export function createNotFoundResponse(locale: Locale, headOnly = false): Response {
  const copy = getLayoutChromeLabels(locale);
  const title = escapeHtml(copy.notFoundTitle);
  const recoveryLocales = [locale, ...locales.filter(entry => entry !== locale)];
  const links = recoveryLocales.map(entry =>
    `<a href="${escapeHtml(withBasePath("/" + entry))}" hreflang="${entry}" lang="${entry}">${escapeHtml(getLayoutChromeLabels(entry).notFoundHomeCta)}</a>`
  ).join("");
  const body = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>${title} | ${escapeHtml(siteConfig.name)}</title><style>
    :root{color-scheme:light dark;font-family:system-ui,sans-serif;line-height:1.5;color:#0b1f1a;background:#f7faf7}
    *{box-sizing:border-box}body{margin:0}main{max-width:42rem;min-height:100vh;margin:auto;padding:2rem 1rem;display:flex;flex-direction:column;justify-content:center;text-align:center}
    h1{font-size:clamp(1.75rem,6vw,2.5rem);margin:.5rem 0;overflow-wrap:anywhere}p{margin:.5rem 0 1.5rem}nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.75rem}
    a{display:flex;align-items:center;justify-content:center;min-height:44px;padding:.75rem;color:#14532d;background:#fff;border:1px solid #64748b;border-radius:.5rem;overflow-wrap:anywhere}a:focus-visible{outline:3px solid #14532d;outline-offset:3px}
    @media(prefers-color-scheme:dark){:root{color:#f0fdf4;background:#0b1f1a}a{color:#dcfce7;background:#123b29;border-color:#86efac}a:focus-visible{outline-color:#86efac}}
    </style></head><body><main id="content"><span>404</span><h1>${title}</h1><p>${escapeHtml(copy.notFoundDescription)}</p><nav aria-label="${escapeHtml(copy.nav)}">${links}</nav></main></body></html>`;
  return new Response(headOnly ? null : body, {
    status: 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Vary": "Accept, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
