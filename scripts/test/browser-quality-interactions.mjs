import { negotiationCases, requestRepresentation, checkRepresentation } from "../ops/content-negotiation.mjs";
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

/**
 * Test the optional browser-language hint in the real built app. The root and
 * direct localized URLs must remain stable: no geo-IP or browser-language
 * redirect is allowed to hide pages from crawlers or from user choice.
 */
export async function runLanguageSuggestionScenario({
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
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, "languages", {
        configurable: true,
        get: () => ["tr-TR", "en-US"],
      });
      Object.defineProperty(navigator, "language", {
        configurable: true,
        get: () => "tr-TR",
      });
    });
    await page.goto(`${baseUrl}/en`, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
      localStorage.removeItem("sismosmart-language-preference");
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector('[data-language-suggestion="tr"]', {
      visible: true,
      timeout: 15_000,
    });
    if (new URL(page.url()).pathname !== "/en") {
      throw new Error("Browser-language hint redirected the English page.");
    }

    await page.click('[data-language-suggestion="tr"] button');
    await page.waitForFunction(
      () => !document.querySelector("[data-language-suggestion]"),
      { timeout: 5_000 },
    );
    const chosenEnglish = await page.evaluate(
      () => localStorage.getItem("sismosmart-language-preference"),
    );
    if (chosenEnglish !== "en") {
      throw new Error("Explicit English choice was not remembered.");
    }

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector("main#content");
    await page.evaluate(() => localStorage.removeItem("sismosmart-language-preference"));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector('[data-language-suggestion="tr"]', {
      visible: true,
      timeout: 15_000,
    });

    await Promise.all([
      page.waitForFunction(() => window.location.pathname === "/tr", {
        timeout: 15_000,
      }),
      page.click('[data-language-suggestion="tr"] a'),
    ]);
    const preference = await page.evaluate(
      () => localStorage.getItem("sismosmart-language-preference"),
    );
    if (preference !== "tr") {
      throw new Error("Language choice was not persisted.");
    }

    // A direct English deep link must stay English even for a Turkish browser.
    await page.goto(`${baseUrl}/en/product`, { waitUntil: "domcontentloaded" });
    if (new URL(page.url()).pathname !== "/en/product") {
      throw new Error("Direct locale link redirected away from English.");
    }
    return {
      key: "language-suggestion",
      locale: "en",
      path: "/en",
      status: 200,
    };
  } catch (error) {
    await screenshotFailureImpl(page, "language-suggestion").catch(() => {});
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
  for (const [path, accept, expected, method = "GET", status = 200] of negotiationCases) {
    const response = await requestRepresentation({ baseUrl, path, accept, expected, method });
    try {
      const failure = checkRepresentation(response, expected, status, "origin");
      if (failure) throw new Error(failure + " for " + path + " and " + accept);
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

async function probeBaseUri(page) {
  return page.evaluate(() => {
    // Exercise document URL resolution without a request or navigation.
    const anchor = document.createElement("a");
    anchor.setAttribute("href", "probe");
    const originalBase = document.baseURI;
    const originalHref = anchor.href;
    const base = document.createElement("base");
    base.href = new URL("/__csp-base-probe__/", location.origin).href;
    try {
      document.head.prepend(base);
      return {
        baseChanged: document.baseURI !== originalBase,
        hrefChanged: anchor.href !== originalHref,
      };
    } finally {
      base.remove();
    }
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
        const baseProbe = await probeBaseUri(page);
        if (baseProbe.baseChanged !== shouldExecute || baseProbe.hrefChanged !== shouldExecute) {
          throw new Error("CSP base URL control fixture failed: " + path);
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
        if (!policy.split(";").some((directive) => directive.trim() === "base-uri 'none'")) {
          throw new Error("Base URL policy missing: " + locale);
        }
        const baseProbe = await probeBaseUri(page);
        if (baseProbe.baseChanged || baseProbe.hrefChanged) {
          throw new Error("Base URL changed despite CSP: " + locale);
        }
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

export async function runKeyboardScenarios({ baseUrl, blockedExternalHosts, browser }) {
  const results = [];
  for (const locale of ["en", "tr", "es", "id", "pt", "it"]) {
    const key = "keyboard-" + locale;
    const routePath = "/" + locale;
    const page = await preparePage(browser, blockedExternalHosts, { width: 320, height: 700, isMobile: true });
    let stage = "skip-link";
    try {
      const response = await page.goto(baseUrl + routePath, { waitUntil: "domcontentloaded", timeout: 30_000 });
      if (response?.status() !== 200) throw new Error(key + ": page unavailable");
      await page.keyboard.press("Tab");
      if (!await page.evaluate(() => document.activeElement?.matches(".skip-link"))) {
        throw new Error(key + ": first Tab did not reach skip link");
      }
      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
      if (!await page.evaluate(() => location.hash === "#content" &&
        document.querySelector("main#content")?.contains(document.activeElement))) {
        throw new Error(key + ": skip link did not move keyboard navigation into main content");
      }

      stage = "menu-navigation";
      // Start a fresh document (not a same-document fragment navigation).
      await page.goto("about:blank");
      const menuResponse = await page.goto(baseUrl + routePath, { waitUntil: "domcontentloaded", timeout: 30_000 });
      if (menuResponse?.status() !== 200) throw new Error(key + ": menu page unavailable");
      let reachedMenu = false;
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press("Tab");
        reachedMenu = await page.evaluate(() => document.activeElement?.matches("[data-mobile-nav-trigger]"));
        if (reachedMenu) break;
      }
      if (!reachedMenu) throw new Error(key + ": mobile menu not reachable by keyboard");
      stage = "menu-open";
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.querySelector("dialog[data-mobile-nav-dialog]")?.open &&
        document.activeElement?.matches("[data-mobile-nav-close]"), { timeout: 5_000 });
      stage = "reverse-focus-wrap";
      await page.keyboard.down("Shift");
      try {
        await page.keyboard.press("Tab");
      } finally {
        await page.keyboard.up("Shift");
      }
      await page.waitForFunction(() => {
        const links = document.querySelectorAll("dialog[data-mobile-nav-dialog] nav a[href]");
        return links.length > 0 && document.activeElement === links[links.length - 1];
      }, { timeout: 5_000 });
      stage = "forward-focus-wrap";
      await page.keyboard.press("Tab");
      await page.waitForFunction(() => document.activeElement?.matches("[data-mobile-nav-close]"), { timeout: 5_000 });
      stage = "escape-focus-restore";
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector("dialog[data-mobile-nav-dialog]")?.open &&
        document.activeElement?.matches("[data-mobile-nav-trigger]"), { timeout: 5_000 });
      results.push({ key, locale, path: routePath, status: 200, viewport: "320x700" });
    } catch (error) {
      await screenshotFailure(page, key).catch(() => {});
      throw new Error(key + " (" + stage + "): " + error.message);
    } finally {
      await page.close();
    }
  }
  return results;
}

// The observed initial-load failure reached document capture, but not bubble.
// Reproduce that event boundary deterministically without relying on React's
// hydration timing or changing browser/CI settings.
export async function runMobileMenuInterruptedActivation({ baseUrl, blockedExternalHosts, browser }) {
  const key = "mobile-menu-interrupted-activation";
  const page = await preparePage(browser, blockedExternalHosts, { width: 390, height: 480, isMobile: true, hasTouch: true });
  let stage = "setup";
  try {
    const response = await page.goto(baseUrl + "/id", { waitUntil: "domcontentloaded" });
    if (response?.status() !== 200) throw new Error("Page unavailable");
    const necessary = await page.$('[data-cookie-choice="necessary"]');
    if (necessary && await necessary.isVisible()) await necessary.click();
    await page.evaluate(() => {
      // Model a descendant event boundary that stops propagation, but does not
      // cancel the browser's native default action.
      window.__interruptedMenuClicks = 0;
      document.documentElement.addEventListener("click", event => {
        if (!event.target.closest("[data-mobile-nav-trigger], [data-mobile-nav-close]")) return;
        window.__interruptedMenuClicks++;
        event.stopPropagation();
      }, true);
    });
    for (const input of ["keyboard", "mouse", "touch"]) {
      stage = input + "-open";
      const trigger = "[data-mobile-nav-trigger]";
      if (input === "keyboard") {
        await page.focus(trigger);
        await page.keyboard.press("Enter");
      } else if (input === "mouse") {
        await page.click(trigger);
      } else {
        await page.tap(trigger);
      }
      await page.waitForFunction(() => document.querySelector("[data-mobile-nav-dialog]")?.open &&
        document.activeElement?.matches("[data-mobile-nav-close]") &&
        document.querySelector("[data-mobile-nav-trigger]").getAttribute("aria-expanded") === "true", { timeout: 5_000 });
      stage = input + "-close";
      await page.focus("[data-mobile-nav-close]");
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => !document.querySelector("[data-mobile-nav-dialog]")?.open &&
        document.activeElement?.matches("[data-mobile-nav-trigger]") &&
        document.activeElement.getAttribute("aria-expanded") === "false", { timeout: 5_000 });
    }
    if (await page.evaluate(() => window.__interruptedMenuClicks) !== 6) {
      throw new Error("Not all six activations crossed the interrupted event boundary");
    }
    // Native Tab normally traverses the modal. At its two boundaries the
    // explicit wrap must also survive interrupted descendant propagation.
    await page.evaluate(() => {
      window.__interruptedMenuKeys = 0;
      document.documentElement.addEventListener("keydown", event => {
        const dialog = document.querySelector("dialog[data-mobile-nav-dialog]");
        if (event.key !== "Tab" || !dialog?.open || !dialog.contains(event.target)) return;
        window.__interruptedMenuKeys++;
        event.stopPropagation();
      }, true);
    });
    stage = "interrupted-wrap-open";
    await page.focus("[data-mobile-nav-trigger]");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelector("[data-mobile-nav-dialog]")?.open &&
      document.activeElement?.matches("[data-mobile-nav-close]"), { timeout: 5_000 });
    stage = "interrupted-reverse-wrap";
    await page.keyboard.down("Shift");
    try { await page.keyboard.press("Tab"); } finally { await page.keyboard.up("Shift"); }
    await page.waitForFunction(() => {
      const links = document.querySelectorAll("dialog[data-mobile-nav-dialog] nav a[href]");
      return links.length > 0 && document.activeElement === links[links.length - 1];
    }, { timeout: 5_000 });
    stage = "interrupted-forward-wrap";
    await page.keyboard.press("Tab");
    await page.waitForFunction(() => document.activeElement?.matches("[data-mobile-nav-close]"), { timeout: 5_000 });
    stage = "interrupted-native-tab";
    await page.keyboard.press("Tab");
    await page.waitForFunction(() => document.activeElement ===
      document.querySelector("dialog[data-mobile-nav-dialog] nav a[href]"), { timeout: 5_000 });
    if (await page.evaluate(() => window.__interruptedMenuKeys) !== 3) {
      throw new Error("Not all three Tab events crossed the interrupted boundary");
    }
    stage = "interrupted-escape";
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("[data-mobile-nav-dialog]")?.open &&
      document.activeElement?.matches("[data-mobile-nav-trigger]"), { timeout: 5_000 });
    return { key, locale: "id", path: "/id", status: 200, viewport: "390x480" };
  } catch (error) {
    await screenshotFailure(page, key).catch(() => {});
    throw new Error(key + " (" + stage + "): " + error.message);
  } finally {
    await page.close();
  }
}

export async function runMobileMenuScrollScenario({ baseUrl, blockedExternalHosts, browser }) {
  const key = "mobile-menu-scroll";
  const page = await preparePage(browser, blockedExternalHosts, { width: 390, height: 480, isMobile: true, hasTouch: true });
  try {
    const response = await page.goto(baseUrl + "/tr", { waitUntil: "domcontentloaded" });
    if (response?.status() !== 200) throw new Error("Mobile menu page unavailable");
    // Analytics may be disabled in the local build; consent is not under test here.
    const necessary = await page.$('[data-cookie-choice="necessary"]');
    if (necessary && await necessary.isVisible()) await necessary.click();
    await page.evaluate(() => window.scrollTo(0, 120));
    const start = await page.evaluate(() => window.scrollY);
    const openMenu = async () => {
      await page.click("[data-mobile-nav-trigger]");
      await page.waitForFunction(() => document.querySelector("dialog[data-mobile-nav-dialog]")?.open &&
        document.activeElement?.matches("[data-mobile-nav-close]"));
    };
    const wheel = async (x, y, deltaY) => {
      await page.mouse.move(x, y);
      await page.mouse.wheel({ deltaY });
      // Observe the compositor after the dispatched wheel input.
      await page.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))));
    };
    await openMenu();
    await wheel(10, 240, 600);
    if (await page.evaluate(() => scrollY) !== start) throw new Error("Backdrop scrolled the document");
    await wheel(250, 300, 500);
    await page.waitForFunction(() => document.querySelector("dialog[data-mobile-nav-dialog] nav")?.scrollTop > 0);
    await wheel(250, 300, 1600);
    if (await page.evaluate(() => scrollY) !== start) throw new Error("Panel scroll chained to the document");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog[data-mobile-nav-dialog]")?.open &&
      document.activeElement?.matches("[data-mobile-nav-trigger]"));
    if (await page.evaluate(() => scrollY) !== start) throw new Error("Closing the mobile menu changed reading position");
    await openMenu();
    await page.click("[data-mobile-nav-close]");
    await page.waitForFunction(() => !document.querySelector("dialog[data-mobile-nav-dialog]")?.open);
    await openMenu();
    await page.mouse.click(10, 240);
    await page.waitForFunction(() => !document.querySelector("dialog[data-mobile-nav-dialog]")?.open);
    if (await page.evaluate(() => scrollY) !== start) throw new Error("Dismissal changed reading position");
    await openMenu();
    await page.setViewport({ width: 1440, height: 900 });
    await page.waitForFunction(() => !document.querySelector("dialog[data-mobile-nav-dialog]")?.open &&
      getComputedStyle(document.documentElement).overflowY !== "hidden");
    return { key, locale: "tr", path: "/tr", status: 200, viewport: "390x480" };
  } catch (error) {
    await screenshotFailure(page, key).catch(() => {});
    throw error;
  } finally {
    await page.close();
  }
}

// Check the reading position over multiple rendered frames rather than only
// the initial focus transition. Full Chrome can move it after opening.
async function assertStableMenuPosition(page, expected, isOpen) {
  const stable = await page.evaluate((position, open) => new Promise(resolve => {
    const deadline = performance.now() + 300;
    function check() {
      const dialog = document.querySelector("dialog[data-mobile-nav-dialog]");
      const focus = open
        ? dialog.contains(document.activeElement)
        : document.activeElement?.matches("[data-mobile-nav-trigger]");
      if (window.scrollY !== position || dialog.open !== open || !focus) {
        resolve(false);
      } else if (performance.now() >= deadline) {
        resolve(true);
      } else {
        requestAnimationFrame(check);
      }
    }
    check();
  }), expected, isOpen);
  if (!stable) throw new Error("Reading position or focus changed while menu was " + (isOpen ? "open" : "closing"));
}

export async function runMobileMenuPositionScenarios({ baseUrl, blockedExternalHosts, browser }) {
  const results = [];
  for (const locale of ["en", "tr", "es", "id", "pt", "it"]) {
    const key = "mobile-menu-position-" + locale;
    const page = await preparePage(browser, blockedExternalHosts, { width: 390, height: 480, isMobile: true, hasTouch: true });
    try {
      const response = await page.goto(baseUrl + "/" + locale, { waitUntil: "domcontentloaded" });
      if (response?.status() !== 200) throw new Error("Mobile menu page unavailable");
      await page.waitForSelector("[data-mobile-nav-trigger]", { visible: true });
      await page.evaluate(async () => { await document.fonts.ready; });
      const necessary = await page.$('[data-cookie-choice="necessary"]');
      if (necessary && await necessary.isVisible()) await necessary.click();

      for (const input of ["mouse", "touch", "keyboard"]) {
        const previous = await page.evaluate(() => window.scrollY);
        await page.mouse.move(180, 400);
        await page.mouse.wheel({ deltaY: 400 });
        await page.waitForFunction(y => window.scrollY > y, { timeout: 5_000 }, previous);
        // Wait for compositor/scroll anchoring to settle after real wheel input.
        const settled = await page.evaluate(() => new Promise(resolve => {
          let position = window.scrollY;
          let since = performance.now();
          const deadline = since + 3_000;
          function check() {
            if (window.scrollY !== position) {
              position = window.scrollY;
              since = performance.now();
            }
            if (performance.now() - since >= 250) resolve(true);
            else if (performance.now() >= deadline) resolve(false);
            else requestAnimationFrame(check);
          }
          check();
        }));
        if (!settled) throw new Error("Reading position did not settle after wheel input");
        const start = await page.evaluate(() => window.scrollY);
        const center = await page.$eval("[data-mobile-nav-trigger]", element => {
          const rect = element.getBoundingClientRect();
          return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
        });
        if (input === "mouse") await page.mouse.click(center.x, center.y);
        else if (input === "touch") await page.touchscreen.tap(center.x, center.y);
        else {
          await page.$eval("[data-mobile-nav-trigger]", element => element.focus({ preventScroll: true }));
          await page.keyboard.press("Enter");
        }
        await page.waitForFunction(() => document.querySelector("dialog[data-mobile-nav-dialog]")?.open &&
          document.activeElement?.matches("[data-mobile-nav-close]"), { timeout: 5_000 });
        await assertStableMenuPosition(page, start, true);
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !document.querySelector("dialog[data-mobile-nav-dialog]")?.open &&
          document.activeElement?.matches("[data-mobile-nav-trigger]") &&
          document.activeElement.getAttribute("aria-expanded") === "false", { timeout: 5_000 });
        await assertStableMenuPosition(page, start, false);
      }
      results.push({ key, locale, path: "/" + locale, status: 200, viewport: "390x480" });
    } catch (error) {
      await screenshotFailure(page, key).catch(() => {});
      throw new Error(key + ": " + error.message);
    } finally {
      await page.close();
    }
  }
  return results;
}

export async function runMobileMenuFallbackScenario({ baseUrl, blockedExternalHosts, browser }) {
  const key = "mobile-menu-no-script";
  const page = await preparePage(browser, blockedExternalHosts, { width: 320, height: 480, isMobile: true, hasTouch: true });
  try {
    await page.setJavaScriptEnabled(false);
    // CSS is not guaranteed to arrive before DOMContentLoaded. Keep the
    // native disclosure usable even when the stylesheet never arrives.
    const session = await page.createCDPSession();
    try {
      await session.send("Network.enable");
      await session.send("Network.setBlockedURLs", { urls: ["*.css"] });
      await page.goto(baseUrl + "/tr", { waitUntil: "load" });
      const initial = await page.evaluate(() => ({
        noScript: matchMedia("(scripting: none)").matches,
        headerPosition: getComputedStyle(document.querySelector("header")).position,
        triggerHidden: getComputedStyle(document.querySelector("[data-mobile-nav-trigger]")).display === "none",
      }));
      if (!initial.noScript || initial.headerPosition !== "static" || !initial.triggerHidden) {
        throw new Error("Unstyled no-script menu must expose only the native disclosure: " + JSON.stringify(initial));
      }
      await page.click("[data-mobile-nav-fallback] summary");
      await page.waitForFunction(() => document.querySelector("[data-mobile-nav-fallback]")?.open);
      await page.waitForSelector('[data-mobile-nav-fallback] nav a[href="/tr/product"]', { visible: true });
    } finally {
      await session.send("Network.setBlockedURLs", { urls: [] });
      await session.detach();
    }
    await page.goto("about:blank");
    const response = await page.goto(baseUrl + "/tr", { waitUntil: "load" });
    if (response?.status() !== 200) throw new Error("Fallback page unavailable");
    if (await page.$eval("header", element => getComputedStyle(element).position) !== "sticky") {
      throw new Error("Styled fallback stylesheet not applied");
    }
    await page.waitForSelector("[data-mobile-nav-fallback] summary", { visible: true });
    if (await page.$eval("[data-mobile-nav-trigger]", element => getComputedStyle(element).display !== "none")) {
      throw new Error("Scripted menu trigger visible without JavaScript");
    }
    await page.click("[data-mobile-nav-fallback] summary");
    await page.waitForFunction(() => document.querySelector("[data-mobile-nav-fallback]")?.open);
    await page.waitForSelector('[data-mobile-nav-fallback] nav a[href="/tr/product"]', { visible: true });
    await page.click("[data-mobile-nav-fallback] summary");
    await page.waitForFunction(() => !document.querySelector("[data-mobile-nav-fallback]")?.open);
    await page.click("[data-mobile-nav-fallback] summary");
    await Promise.all([
      page.waitForNavigation({ waitUntil: "domcontentloaded" }),
      page.click('[data-mobile-nav-fallback] nav a[href="/tr/product"]'),
    ]);
    if (new URL(page.url()).pathname !== "/tr/product") throw new Error("No-script navigation failed");
    return { key, locale: "tr", path: "/tr/product", status: 200, viewport: "320x480" };
  } catch (error) {
    await screenshotFailure(page, key).catch(() => {});
    throw error;
  } finally {
    await page.close();
  }
}

const productDesignWording = {
  tr: ["Cihaz tasarımı", "Bunlar pilotlarda doğrulanması gereken tasarım hedefleri.", "Cihaz sayısı ve yerleşimi, binaya ve ölçüm amacına göre pilotta belirlenir.", "Planlanan Ethernet ve Wi-Fi bağlantısı, veri güvenliği, uygulama ekranları ve yazılım güncellemeleri."],
  en: ["Device design", "These are design targets that still need pilot validation.", "Device count and placement will be determined in the pilot based on the building and measurement goal.", "Planned Ethernet and Wi-Fi connectivity, data security, app review screens and software updates."],
  es: ["Diseño del dispositivo", "Son objetivos de diseño pendientes de validación en pilotos.", "La cantidad y la ubicación de los dispositivos se definirán en el piloto según el edificio y el objetivo de medición.", "Conectividad Ethernet y Wi-Fi prevista, seguridad de los datos, pantallas de revisión y actualizaciones de software."],
  id: ["Desain perangkat", "Ini adalah target desain yang masih perlu divalidasi dalam pilot.", "Jumlah dan penempatan perangkat akan ditentukan dalam pilot sesuai bangunan dan tujuan pengukuran.", "Konektivitas Ethernet dan Wi-Fi yang direncanakan, keamanan data, layar tinjauan app, dan pembaruan software."],
  pt: ["Projeto do dispositivo", "São objetivos de projeto que ainda precisam de validação nos pilotos.", "A quantidade e a posição dos dispositivos serão definidas no piloto conforme o prédio e o objetivo da medição.", "Conectividade Ethernet e Wi-Fi planejada, segurança dos dados, telas de revisão e atualizações de software."],
  it: ["Progetto del dispositivo", "Sono obiettivi di progetto ancora da validare nei progetti pilota.", "Il numero e la posizione dei dispositivi saranno definiti nel progetto pilota in base all'edificio e all'obiettivo di misura.", "Connettività Ethernet e Wi-Fi prevista, sicurezza dei dati, schermate di revisione e aggiornamenti software."],
};

export async function runPilotApplicationJourney({ baseUrl, blockedExternalHosts, browser }) {
  const results = [];
  for (const [locale, width, height] of [
    ...["en", "tr", "es", "id", "pt", "it"].map(locale => [locale, 390, 844]),
    ["tr", 320, 480],
    ["tr", 1440, 900],
  ]) {
    const key = "pilot-application-" + locale + "-" + width;
    const page = await preparePage(browser, blockedExternalHosts, { width, height, isMobile: width < 1024 });
    try {
      const route = "/" + locale + "/pilot-program";
      const product = await page.goto(baseUrl + "/" + locale + "/product", { waitUntil: "domcontentloaded" });
      if (product?.status() !== 200) throw new Error("Product page unavailable");
      const wording = await page.evaluate(([heading, qualification, placement, securityTarget]) => {
        const headings = [...document.querySelectorAll("main h2")];
        const overview = headings.find(node => node.textContent === heading)?.parentElement;
        return Boolean(overview?.querySelector("p:last-child")?.textContent === qualification &&
          [...(overview.parentElement?.querySelectorAll("p") || [])].some(node => node.textContent === securityTarget) &&
          [...document.querySelectorAll("main p")].some(node => node.textContent === placement));
      }, productDesignWording[locale]);
      if (!wording) throw new Error("Product design overview is missing the localized pilot evidence qualification");

      const comparison = await page.evaluate(() => {
        const table = document.querySelector("main table");
        const region = table?.parentElement;
        const rows = [...(table?.tBodies[0]?.rows || [])];
        const columns = [...(table?.tHead?.rows[0]?.cells || [])];
        return Boolean(region?.getAttribute("role") === "region" &&
          region.tabIndex === 0 && region.getAttribute("aria-label") &&
          table.getAttribute("aria-label") === region.getAttribute("aria-label") &&
          columns.length === 4 && columns.every(cell => cell.matches('th[scope="col"]')) &&
          rows.length > 0 && rows.every(row => row.cells[0]?.matches('th[scope="row"]') &&
            [...row.cells].slice(1).every(cell => cell.matches("td"))));
      });
      if (!comparison) throw new Error("Product comparison lost accessible table headers or scroll-region semantics");

      const necessary = await page.$('[data-cookie-choice="necessary"]');
      if (necessary && await necessary.isVisible()) await necessary.click();
      const productLink = 'main a[href="' + route + '"]';
      await page.waitForSelector(productLink, { visible: true });
      const [response] = await Promise.all([
        page.waitForNavigation({ waitUntil: "domcontentloaded" }),
        page.click(productLink),
      ]);
      if (response?.status() !== 200 || new URL(page.url()).pathname !== route) {
        throw new Error("Pilot page unavailable from product CTA");
      }
      const link = 'main a[href="#pilot-application"]';
      await page.waitForSelector(link, { visible: true, timeout: 5_000 });
      await page.evaluate(async () => { await document.fonts.ready; });
      for (const input of ["mouse", "keyboard"]) {
        if (input === "mouse") await page.click(link);
        else {
          await page.$eval(link, element => element.focus());
          await page.keyboard.press("Enter");
        }
        await page.waitForFunction(() => {
          const heading = document.getElementById("pilot-application");
          const field = document.querySelector('form[data-analytics-form="pilot_program"] input[name="name"]');
          const header = document.querySelector("header");
          if (!heading || !field || !header) return false;
          const rect = heading.getBoundingClientRect();
          return location.hash === "#pilot-application" && document.activeElement === heading &&
            rect.top >= header.getBoundingClientRect().bottom && rect.bottom <= innerHeight &&
            field.getBoundingClientRect().bottom <= innerHeight &&
            document.documentElement.scrollWidth <= innerWidth;
        }, { timeout: 5_000 });
        await page.keyboard.press("Tab");
        if (!await page.evaluate(() => document.activeElement?.matches('form[data-analytics-form="pilot_program"] input[name="name"]'))) {
          throw new Error("Next Tab did not reach the first required field");
        }
      }
      results.push({ key, locale, path: route, status: 200, viewport: width + "x" + height });
    } catch (error) {
      await screenshotFailure(page, key).catch(() => {});
      throw new Error(key + ": " + error.message);
    } finally {
      await page.close();
    }
  }
  const page = await preparePage(browser, blockedExternalHosts, { width: 390, height: 844, isMobile: true });
  try {
    await page.setJavaScriptEnabled(false);
    const response = await page.goto(baseUrl + "/tr/pilot-program", { waitUntil: "domcontentloaded" });
    if (response?.status() !== 200) throw new Error("Pilot page unavailable without JavaScript");
    await page.click('main a[href="#pilot-application"]');
    await page.waitForFunction(() => {
      const heading = document.getElementById("pilot-application");
      return location.hash === "#pilot-application" && heading &&
        heading.getBoundingClientRect().top >= document.querySelector("header").getBoundingClientRect().bottom &&
        heading.getBoundingClientRect().bottom <= innerHeight;
    }, { timeout: 5_000 });
    results.push({ key: "pilot-application-no-script", locale: "tr", path: "/tr/pilot-program", status: 200, viewport: "390x844" });
  } finally {
    await page.close();
  }
  return results;
}
