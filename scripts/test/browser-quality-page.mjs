import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  browserQualityRoutes,
  evaluateLayout,
  filterBlockingAxeViolations,
  findDuplicateIds,
  isLoopbackUrl,
} from "./browser-quality-lib.mjs";

const PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const ARTIFACT_ROOT = path.join(PROJECT_ROOT, ".artifacts", "browser-quality");

export async function preparePage(browser, blockedExternalHosts, viewport, colorScheme) {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
    ...(colorScheme ? [{ name: "prefers-color-scheme", value: colorScheme }] : []),
  ]);
  await page.setCacheEnabled(false);
  await page.setViewport(viewport);
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    const url = request.url();
    if (isLoopbackUrl(url)) {
      request.continue().catch(() => {});
      return;
    }
    try {
      blockedExternalHosts.add(new URL(url).hostname);
    } catch {
      blockedExternalHosts.add("unparseable-external-request");
    }
    request.abort("blockedbyclient").catch(() => {});
  });
  return page;
}

export async function collectPageQuality(page, axeSource) {
  const pageState = await page.evaluate(() => {
    const main = document.querySelector("main#content");
    const h1 = document.querySelector("h1");
    const mainRect = main?.getBoundingClientRect();
    const h1Rect = h1?.getBoundingClientRect();
    return {
      clientWidth: document.documentElement.clientWidth,
      h1Rect: h1Rect
        ? { height: h1Rect.height, width: h1Rect.width }
        : { height: 0, width: 0 },
      ids: [...document.querySelectorAll("[id]")].map((element) => element.id),
      lang: document.documentElement.lang,
      mainRect: mainRect
        ? { height: mainRect.height, width: mainRect.width }
        : { height: 0, width: 0 },
      scrollWidth: document.documentElement.scrollWidth,
    };
  });
  // Evaluate only the trusted local axe bundle via the automation context.
  // Do not disable the page CSP or add an executable script element.
  await page.evaluate(axeSource);
  const axe = await page.evaluate(async (tags) =>
    globalThis.axe.run(document, {
      runOnly: {
        type: "tag",
        values: tags,
      },
    }),
    ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"],
  );
  const blockingAxe = filterBlockingAxeViolations(axe.violations);
  const duplicateIds = findDuplicateIds(pageState.ids);
  const layout = evaluateLayout(pageState);
  return {
    blockingAxe,
    duplicateIds,
    lang: pageState.lang,
    layout,
    totalAxeViolations: axe.violations.length,
  };
}

export async function screenshotFailure(
  page,
  key,
  { artifactRoot = ARTIFACT_ROOT } = {},
) {
  await fs.mkdir(artifactRoot, { recursive: true });
  const safeKey = key.replace(/[^a-z0-9_-]/gi, "-");
  await page.screenshot({
    fullPage: true,
    path: path.join(artifactRoot, `${safeKey}.png`),
  });
}

export async function runPageScenario({
  axeSource,
  baseUrl,
  blockedExternalHosts,
  browser,
  collectPageQualityImpl = collectPageQuality,
  colorScheme,
  key,
  locale,
  preparePageImpl = preparePage,
  routePath,
  screenshotFailureImpl = screenshotFailure,
  viewport,
}) {
  // The theme toggle stores the resolved theme, so an emulated scheme needs its own profile.
  const context = colorScheme ? await browser.createBrowserContext() : null;
  const page = await preparePageImpl(context || browser, blockedExternalHosts, viewport, colorScheme);
  try {
    const response = await page.goto(`${baseUrl}${routePath}`, {
      waitUntil: "domcontentloaded",
      timeout: 30_000,
    });
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
    });
    if (colorScheme) {
      const theme = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
      if (theme && theme !== colorScheme) throw new Error(`theme=${theme} expected=${colorScheme}`);
    }
    const quality = await collectPageQualityImpl(page, axeSource);
    const status = response?.status() ?? null;
    const blocking =
      status !== 200 ||
      quality.lang !== locale ||
      quality.blockingAxe.length > 0 ||
      quality.duplicateIds.length > 0 ||
      quality.layout.blocking;
    if (blocking) {
      throw new Error(
        `status=${status} lang=${quality.lang} axe=${quality.blockingAxe.length}:${quality.blockingAxe.map((item) => item.id).join(",") || "none"} axeTargets=${quality.blockingAxe.flatMap((item) => item.targets || []).join("|") || "none"} duplicateIds=${quality.duplicateIds.length} overflow=${quality.layout.horizontalOverflowPx}`,
      );
    }
    return {
      blockingAxeCount: 0,
      duplicateIds: [],
      key,
      layout: quality.layout,
      locale,
      path: routePath,
      status,
      totalAxeViolations: quality.totalAxeViolations,
      viewport: `${viewport.width}x${viewport.height}`,
    };
  } catch (error) {
    await screenshotFailureImpl(page, key).catch(() => {});
    throw error;
  } finally {
    await page.close();
    await context?.close();
  }
}


// Read the actual HTTP document and the DOM with scripting disabled. A
// scripted correction must never conceal a wrong server-rendered language.
export async function runDocumentLanguageScenarios({ baseUrl, blockedExternalHosts, browser }) {
  const results = [];
  const failures = [];
  for (const route of browserQualityRoutes) {
    const key = "document-language-" + route.key;
    const page = await preparePage(browser, blockedExternalHosts, { width: 320, height: 700, isMobile: true });
    try {
      await page.setJavaScriptEnabled(false);
      const response = await page.goto(baseUrl + route.path, { waitUntil: "load", timeout: 30_000 });
      const source = await response.text();
      const html = source.match(/<html\b[^>]*>/i)?.[0] || "";
      const rawLang = html.match(/\blang=["']([^"']+)["']/i)?.[1];
      const state = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        scriptingDisabled: matchMedia("(scripting: none)").matches,
        main: Boolean(document.querySelector("main#content")),
      }));
      if (response.status() !== 200 || rawLang !== route.locale || state.lang !== route.locale ||
          !state.scriptingDisabled || !state.main) {
        throw new Error("status=" + response.status() + " rawLang=" + (rawLang || "missing") +
          " domLang=" + state.lang + " expected=" + route.locale +
          " scriptingDisabled=" + state.scriptingDisabled + " main=" + state.main);
      }
      results.push({ key, locale: route.locale, path: route.path, status: 200, viewport: "320x700" });
    } catch (error) {
      failures.push(key + ": " + error.message);
      await screenshotFailure(page, key).catch(() => {});
    } finally {
      await page.close();
    }
  }
  for (const [routePath, locale] of [
    ["/missing/nonexistent/path", "en"],
    ["/zz", "en"],
    ["/tr/nonexistent", "tr"],
    ["/en/guides/nonexistent", "en"],
    ["/es/guides", "es"],
  ]) {
    for (const scripting of [false, true]) {
      const key = "recovery-" + routePath.slice(1).replaceAll("/", "-") + (scripting ? "-scripted" : "-nojs");
      const page = await preparePage(browser, blockedExternalHosts, { width: 320, height: 700, isMobile: true });
      try {
        await page.setJavaScriptEnabled(scripting);
        const response = await page.goto(baseUrl + routePath, { waitUntil: "load", timeout: 15_000 });
        const state = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          heading: document.querySelector("main h1")?.textContent,
          links: [...document.querySelectorAll("main a[hreflang]")].map(link => ({
            locale: link.getAttribute("hreflang"),
            lang: link.getAttribute("lang"),
            path: new URL(link.href).pathname,
          })),
          noindex: document.querySelector('meta[name="robots"]')?.content.includes("noindex"),
          scriptingDisabled: matchMedia("(scripting: none)").matches,
          path: location.pathname,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        }));
        if (response.status() !== 404 || state.lang !== locale || !state.heading ||
            !state.noindex || state.scriptingDisabled === scripting || state.path !== routePath ||
            state.overflow || state.links.map(link => link.locale).sort().join(",") !== "en,es,id,it,pt,tr" ||
            state.links.some(link => link.lang !== link.locale || link.path !== "/" + link.locale)) {
          throw new Error("404 recovery failed: " + JSON.stringify(state));
        }
        if (routePath === "/tr/nonexistent" && !scripting) {
          const headers = response.headers();
          if (!headers["content-security-policy"] || headers["x-frame-options"] !== "DENY" ||
              headers["x-content-type-options"] !== "nosniff" || !headers["strict-transport-security"] ||
              !headers["permissions-policy"] || headers["referrer-policy"] !== "strict-origin-when-cross-origin") {
            throw new Error("Recovery response lost the public security headers");
          }
          await page.keyboard.press("Tab");
          if (!await page.evaluate(() => document.activeElement?.matches('main a[hreflang="tr"]'))) {
            throw new Error("Recovery link was not reachable first by keyboard");
          }
          const [recovered] = await Promise.all([
            page.waitForNavigation({ waitUntil: "load", timeout: 15_000 }),
            page.keyboard.press("Enter"),
          ]);
          if (recovered?.status() !== 200 || !await page.evaluate(() =>
            location.pathname === "/tr" && document.documentElement.lang === "tr" &&
            Boolean(document.querySelector("main#content")))) {
            throw new Error("Recovery link failed to return to the localized home");
          }
        }
        results.push({ key, locale, path: routePath, status: 404, viewport: "320x700" });
      } catch (error) {
        failures.push(key + ": " + error.message);
        await screenshotFailure(page, key).catch(() => {});
      } finally {
        await page.close();
      }
    }
  }
  const redirect = await fetch(baseUrl + "/", { redirect: "manual" });
  if (redirect.status !== 308 || redirect.headers.get("location") !== "/en") failures.push("Default locale redirect changed");
  if (failures.length) throw new Error(failures.length + " document-language failures; " + failures.slice(0, 3).join("; "));
  return results;
}
