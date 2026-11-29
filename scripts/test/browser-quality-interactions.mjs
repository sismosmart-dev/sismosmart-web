import {
  preparePage,
  screenshotFailure,
} from "./browser-quality-page.mjs";
import { startCspProbeFixture } from "./browser-quality-server.mjs";

const CONSENT_KEY = "sismosmart_cookie_consent";

export async function clickVisibleLink(page, href) {
  const clicked = await page.evaluate((targetHref) => {
    const link = [...document.querySelectorAll(`a[href="${targetHref}"]`)].find(
      (candidate) => {
        const rect = candidate.getBoundingClientRect();
        const style = getComputedStyle(candidate);
        return (
          rect.width > 0 && rect.height > 0 && style.visibility !== "hidden"
        );
      },
    );
    if (!link) return false;
    link.click();
    return true;
  }, href);
  if (!clicked)
    throw new Error(`Visible navigation link not found for ${href}.`);
}

export async function runNavigationScenario({
  baseUrl,
  blockedExternalHosts,
  browser,
  clickVisibleLinkImpl = clickVisibleLink,
  preparePageImpl = preparePage,
  screenshotFailureImpl = screenshotFailure,
}) {
  const page = await preparePageImpl(browser, blockedExternalHosts, {
    height: 900,
    width: 1440,
  });
  try {
    await page.goto(`${baseUrl}/en`, { waitUntil: "domcontentloaded" });
    await Promise.all([
      page.waitForFunction(() => window.location.pathname === "/en/product", {
        timeout: 15_000,
      }),
      clickVisibleLinkImpl(page, "/en/product"),
    ]);
    const currentPath = new URL(page.url()).pathname;
    if (currentPath !== "/en/product") {
      throw new Error(`Navigation ended at ${currentPath}.`);
    }
    await page.waitForSelector('[data-locale-switch="tr"]', {
      timeout: 15_000,
    });
    const trHref = await page.$eval('[data-locale-switch="tr"]', (link) =>
      link.getAttribute("href"),
    );
    if (trHref !== "/tr/product") {
      throw new Error(
        `Locale switch did not preserve product path: ${trHref}.`,
      );
    }
    return { key: "navigation", locale: "en", path: currentPath, status: 200 };
  } catch (error) {
    await screenshotFailureImpl(page, "navigation").catch(() => {});
    throw error;
  } finally {
    await page.close();
  }
}

export async function runConsentScenario({
  baseUrl,
  blockedExternalHosts,
  browser,
  preparePageImpl = preparePage,
  screenshotFailureImpl = screenshotFailure,
}) {
  const page = await preparePageImpl(browser, blockedExternalHosts, {
    height: 900,
    width: 1440,
  });
  try {
    await page.goto(`${baseUrl}/en`, { waitUntil: "domcontentloaded" });
    await page.evaluate((key) => localStorage.removeItem(key), CONSENT_KEY);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector("[data-cookie-consent]", { visible: true });
    await page.click('[data-cookie-choice="necessary"]');
    const choice = await page.evaluate(
      (key) => localStorage.getItem(key),
      CONSENT_KEY,
    );
    const hiddenAfterChoice = await page.$eval(
      "[data-cookie-consent]",
      (element) => element.hidden,
    );
    if (choice !== "necessary" || !hiddenAfterChoice) {
      throw new Error(
        "Necessary-only consent choice was not persisted and hidden.",
      );
    }
    for (const nextChoice of ["accepted", "necessary"]) {
      await page.reload({ waitUntil: "domcontentloaded" });
      const hiddenAfterReload = await page.$eval(
        "[data-cookie-consent]",
        (element) => element.hidden,
      );
      if (!hiddenAfterReload) {
        throw new Error("Stored consent did not survive reload.");
      }
      await page.click("[data-cookie-reset]");
      await page.waitForSelector("[data-cookie-consent]", { visible: true });
      const resetChoice = await page.evaluate(
        (key) => localStorage.getItem(key),
        CONSENT_KEY,
      );
      if (resetChoice !== null)
        throw new Error("Consent reset did not clear storage.");
      await page.click(`[data-cookie-choice="${nextChoice}"]`);
      const updatedChoice = await page.evaluate(
        (key) => localStorage.getItem(key),
        CONSENT_KEY,
      );
      const hiddenAfterUpdate = await page.$eval(
        "[data-cookie-consent]",
        (element) => element.hidden,
      );
      if (updatedChoice !== nextChoice || !hiddenAfterUpdate) {
        throw new Error(`Consent choice ${nextChoice} was not persisted after reload.`);
      }
    }
    return { key: "consent", locale: "en", path: "/en", status: 200 };
  } catch (error) {
    await screenshotFailureImpl(page, "consent").catch(() => {});
    throw error;
  } finally {
    await page.close();
  }
}

export async function runContentNegotiationScenario({ baseUrl }) {
  const cases = [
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
    ["/images/device/sismosmart-device-front-320.webp", "image/webp", "image/webp"],
    ["/en/product", "*/*", "text/x-component"],
  ];
  for (const [path, accept, expected, method = "GET", status = 200] of cases) {
    const isRsc = expected === "text/x-component";
    const options = {
      method,
      headers: isRsc ? { accept, rsc: "1" } : { accept },
      redirect: isRsc ? "manual" : "error",
      signal: AbortSignal.timeout(10_000),
    };
    let response = await fetch(baseUrl + path, options);
    try {
      // Next may redirect an RSC request to its canonical cache-busting URL.
      // Only follow one same-origin redirect to the same page, never an external URL.
      if (isRsc && response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        const target = location && new URL(location, baseUrl);
        if (!target || target.origin !== new URL(baseUrl).origin ||
            target.pathname !== path || !target.searchParams.has("_rsc")) {
          throw new Error("Unexpected RSC redirect for " + path);
        }
        void response.body?.cancel().catch(() => undefined);
        response = await fetch(target, { ...options, redirect: "error" });
      }
      const type = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
      const vary = (response.headers.get("vary") ?? "").toLowerCase().split(",").map((value) => value.trim());
      const cache = (response.headers.get("cache-control") ?? "").toLowerCase().split(",").map((value) => value.trim());
      if (response.status !== status || type !== expected) {
        throw new Error("Unexpected representation for " + path + " and " + accept);
      }
      if ((expected === "text/html" || isRsc) && (!cache.includes("no-store") || !vary.includes("rsc"))) {
        throw new Error("HTML cache/RSC protection missing for " + path);
      }
      if (expected === "text/markdown" && (!vary.includes("accept") || !cache.includes("max-age=0") || !cache.includes("must-revalidate"))) {
        throw new Error("Markdown negotiation cache protection missing for " + path);
      }
      if (expected === "image/webp" && (!cache.includes("public") || cache.includes("no-store") || cache.includes("private"))) {
        throw new Error("Static asset cache eligibility missing for " + path);
      }
    } finally {
      void response.body?.cancel().catch(() => undefined);
    }
  }
  return { key: "content-negotiation", locale: "en", path: "/en/product", status: 200 };
}

async function probeInlineHandler(page) {
  return page.evaluate(() => {
    // A detached element belongs to this document and its enforced CSP,
    // but cannot be affected by site-level capture listeners or hidden
    // element activation behavior. Dispatch the same event in both controls.
    const button = document.createElement("button");
    let dispatched = false;
    button.addEventListener("click", () => { dispatched = true; });
    button.setAttribute("onclick", "this.dataset.cspProbe = 'executed'");
    button.dispatchEvent(new MouseEvent("click", { cancelable: true }));
    return { dispatched, executed: button.dataset.cspProbe === "executed" };
  });
}

export async function runCspScenario({ baseUrl, blockedExternalHosts, browser }) {
  const fixture = await startCspProbeFixture();
  try {
    for (const [path, shouldExecute] of [["/allow", true], ["/block", false]]) {
      const page = await preparePage(browser, blockedExternalHosts, { width: 1440, height: 900 });
      try {
        const response = await page.goto(fixture.baseUrl + path, { waitUntil: "domcontentloaded", timeout: 30_000 });
        if (response?.status() !== 200) throw new Error("CSP control fixture unavailable: " + path);
        const probe = await probeInlineHandler(page);
        if (!probe.dispatched || probe.executed !== shouldExecute) {
          throw new Error("CSP control fixture failed: " + path);
        }
      } finally {
        await page.close();
      }
    }

    for (const locale of ["en", "tr", "es", "id", "pt", "it"]) {
      // A fresh page avoids sharing the execution context across locale navigations.
      const page = await preparePage(browser, blockedExternalHosts, { width: 1440, height: 900 });
      try {
        const response = await page.goto(`${baseUrl}/${locale}`, { waitUntil: "domcontentloaded", timeout: 30_000 });
        if (response?.status() !== 200) throw new Error("CSP page unavailable: " + locale);
        const policy = response.headers()["content-security-policy"] ?? "";
        if (!policy.split(";").some((directive) => directive.trim() === "script-src-attr 'none'")) {
          throw new Error("Inline event handler policy missing: " + locale);
        }
        const probe = await probeInlineHandler(page);
        if (!probe.dispatched) throw new Error("CSP probe event did not dispatch: " + locale);
        if (probe.executed) throw new Error("Inline event handler executed despite CSP: " + locale);
        if (locale === "it") {
          const theme = await page.$eval("[data-theme-toggle]", (button) => button.getAttribute("aria-pressed"));
          await page.click("[data-theme-toggle]");
          await page.waitForFunction((previous) => document.querySelector("[data-theme-toggle]")?.getAttribute("aria-pressed") !== previous, { timeout: 5_000 }, theme);
          await page.reload({ waitUntil: "domcontentloaded" });
          const persisted = await page.$eval("[data-theme-toggle]", (button) => button.getAttribute("aria-pressed"));
          if (persisted === theme) throw new Error("Theme choice did not persist with CSP enabled");
        }
      } catch (error) {
        await screenshotFailure(page, "csp-inline-handlers-" + locale).catch(() => {});
        throw error;
      } finally {
        await page.close();
      }
    }
    return { key: "csp-inline-handlers", locale: "it", path: "/it", status: 200 };
  } finally {
    await fixture.close();
  }
}
