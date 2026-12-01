import { NextResponse, type NextRequest } from "next/server.js";

import { resolveAgentPage } from "@/lib/agent-discovery";
import { routeSegments } from "@/lib/pages";
import { isGuideLocale } from "@/lib/guides/types";
import { getGuideBySlug } from "@/lib/guides/catalog";
import { createNotFoundResponse, resolveInvalidPageLocale } from "@/lib/not-found-response";

function getRepresentationQualities(acceptHeader: string | null) {
  const qualities = new Map<string, number>();
  for (const entry of (acceptHeader ?? "").split(",")) {
    const [mediaType, ...parameters] = entry
      .trim()
      .split(";")
      .map((part) => part.trim().toLowerCase());
    if (!["text/markdown", "text/html", "text/*", "*/*"].includes(mediaType)) continue;
    const quality = parameters.find((parameter) => /^q\s*=/.test(parameter));
    const raw = quality?.slice(quality.indexOf("=") + 1).trim();
    // Accept decimal weights in [0, 1]; retain support for finer decimal precision.
    const q = quality === undefined ? 1 :
      raw && /^(?:0(?:\.\d*)?|1(?:\.0*)?)$/.test(raw) ? Number(raw) : 0;
    qualities.set(mediaType, Math.max(qualities.get(mediaType) ?? 0, q));
  }

  return qualities;
}

function acceptsMarkdown(qualities: ReadonlyMap<string, number>) {
  // A wildcard never opts a visitor into Markdown; HTML wins equal weights.
  // An exact HTML media range takes precedence over less specific wildcards.
  const markdown = qualities.get("text/markdown") ?? 0;
  const html = qualities.get("text/html") ?? qualities.get("text/*") ?? qualities.get("*/*") ?? 0;
  return markdown > 0 && markdown > html;
}

function resolveGuidePath(pathname: string, directMarkdown: boolean): string | null {
  const expression = directMarkdown
    ? /^\/([a-z]{2})\/guides(?:\/([^/]+))?\.md$/
    : /^\/([a-z]{2})\/guides(?:\/([^/]+))?\/?$/;
  const match = expression.exec(pathname);
  if (!match) return null;

  const [, locale, slug] = match;
  if (!isGuideLocale(locale)) return null;

  if (!slug) {
    return `/markdown/guides/${locale}`;
  }

  const guide = getGuideBySlug(locale, slug);
  if (!guide) return null;

  return `/markdown/guides/${locale}/${slug}`;
}

function parseLocalizedPath(pathname: string, directMarkdown: boolean) {
  const expression = directMarkdown
    ? /^\/([a-z]{2})(?:\/([^/]+))?\.md$/
    : /^\/([a-z]{2})(?:\/([^/]+))?\/?$/;
  const match = expression.exec(pathname);
  if (!match) return null;

  const [, locale, segment] = match;
  if (segment === "home") return null;

  return resolveAgentPage(locale, segment ?? null);
}

function internalMarkdownPath(
  resolved: NonNullable<ReturnType<typeof resolveAgentPage>>,
) {
  const page =
    resolved.pageKey === "home"
      ? "home"
      : routeSegments[resolved.pageKey].slice(1);
  return `/markdown/${resolved.locale}/${page}`;
}

export function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }

  const pathname = request.nextUrl.pathname;
  const isDirectMarkdown = pathname.endsWith(".md");
  const qualities = getRepresentationQualities(request.headers.get("accept"));
  const shouldNegotiate = acceptsMarkdown(qualities);
  if (!isDirectMarkdown && !shouldNegotiate) {
    // Next.js normalizes internal Flight headers before Proxy. Require an
    // explicit HTML preference rather than treating a wildcard (used by
    // the App Router RSC client) as a document request.
    if ((qualities.get("text/html") ?? 0) > 0 && request.headers.get("rsc") !== "1") {
      const invalidLocale = resolveInvalidPageLocale(pathname);
      if (invalidLocale) return createNotFoundResponse(invalidLocale, request.method === "HEAD");
    }
    return NextResponse.next();
  }

  const guidePath = resolveGuidePath(pathname, isDirectMarkdown);
  if (guidePath) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = guidePath;
    return NextResponse.rewrite(rewriteUrl);
  }

  const resolved = parseLocalizedPath(pathname, isDirectMarkdown);
  if (!resolved) {
    return NextResponse.next();
  }

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = internalMarkdownPath(resolved);
  return NextResponse.rewrite(rewriteUrl);
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|_next(?:/|$)|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|sitemap\\.md$|llms(?:-full)?\\.txt$|AGENTS\\.md$|openapi\\.json$).*)",
  ],
};
