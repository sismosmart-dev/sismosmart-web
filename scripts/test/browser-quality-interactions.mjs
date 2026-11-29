import {
  preparePage,
  screenshotFailure,
} from "./browser-quality-page.mjs";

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
    ["/en/product", "text/html, text/markdown;q=0.2", "text/html"],
    ["/en/product", "text/markdown, text/html;q=0.2", "text/markdown"],
    ["/en/product", "text/html, text/markdown", "text/html"],
    ["/en/guides", "text/html", "text/html"],
    ["/tr/guides", "text/markdown", "text/markdown"],
    ["/en/product.md", "text/html", "text/markdown"],
  ];
  for (const [path, accept, expected] of cases) {
    const response = await fetch(baseUrl + path, {
      headers: { accept },
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    try {
      const type = response.headers.get("content-type") ?? "";
      const vary = (response.headers.get("vary") ?? "").toLowerCase().split(",").map((value) => value.trim());
      const cache = (response.headers.get("cache-control") ?? "").toLowerCase();
      if (response.status !== 200 || !type.startsWith(expected)) {
        throw new Error("Unexpected representation for " + path + " and " + accept);
      }
      if (expected === "text/html" && (!cache.includes("no-store") || !vary.includes("rsc"))) {
        throw new Error("HTML cache/RSC protection missing for " + path);
      }
      if (expected === "text/markdown" && (!vary.includes("accept") || !cache.includes("must-revalidate"))) {
        throw new Error("Markdown negotiation cache protection missing for " + path);
      }
    } finally {
      void response.body?.cancel().catch(() => undefined);
    }
  }
  return { key: "content-negotiation", locale: "en", path: "/en/product", status: 200 };
}
