import assert from "node:assert/strict";
import { preparePage, screenshotFailure } from "./browser-quality-page.mjs";

const form = 'form[data-analytics-form="pilot_program"]';
const field = form + ' input[name="name"]';
const ctaEvent = "sismosmart_journey_cta";
const startEvent = "sismosmart_pilot_start";
const successEvent = "sismosmart_form_success";

async function capture(page, locale, expected) {
  const result = await page.evaluate(({ expected, locale, ctaEvent, startEvent, successEvent }) => {
    const events = (window.dataLayer || []).map(entry => Array.from(entry))
      .filter(entry => entry[0] === "event" && [ctaEvent, startEvent, successEvent].includes(entry[1]));
    // Never return payloads: check exact keys and fixed values inside the browser.
    return {
      count: events.length,
      matches: events.length === expected.length && events.every((entry, index) => {
        const params = entry[2];
        const [name, stage] = expected[index];
        if (name === successEvent) {
          return entry[1] === name && params?.form_type === "pilot_program" &&
            params.locale === locale && params.page_path === "/" + locale + "/pilot-program" &&
            params.transport_type === "beacon" && /^G-/.test(params.send_to) &&
            Object.keys(params).sort().join(",") === "form_type,locale,page_path,send_to,transport_type";
        }
        return entry[1] === name && params?.stage === stage && params.locale === locale &&
          params.transport_type === "beacon" && /^G-/.test(params.send_to) &&
          Object.keys(params).sort().join(",") === "locale,send_to,stage,transport_type";
      }),
    };
  }, { expected, locale, ctaEvent, startEvent, successEvent });
  assert.ok(result.matches, "Journey event contract mismatch; count=" + result.count);
}

async function load(page, baseUrl, path) {
  const response = await page.goto(baseUrl + path, { waitUntil: "load" });
  assert.equal(response?.status(), 200, "Journey page unavailable");
  await page.waitForFunction(() => !!window.__sismosmartAnalytics);
}
async function consent(page, choice) {
  await page.waitForSelector('[data-cookie-choice="' + choice + '"]', { visible: true });
  await page.click('[data-cookie-choice="' + choice + '"]');
  await page.waitForFunction(value => window.__sismosmartAnalytics.getConsent() === value, {}, choice);
}
async function edit(page, selector = field) {
  await page.click(selector);
  await page.keyboard.type("Synthetic journey");
}
async function activate(page, selector, keyboard = false) {
  // Prevent navigation only in the event-contract probe, after the real
  // activation has been dispatched. Separate journey tests cover navigation.
  await page.$eval(selector, element => element.addEventListener("click", event => event.preventDefault(), { once: true }));
  if (keyboard) {
    await page.$eval(selector, element => element.focus());
    await page.keyboard.press("Enter");
  } else await page.click(selector);
}

export async function runJourneyAnalyticsScenarios({ baseUrl, blockedExternalHosts, browser }) {
  const results = [];
  for (const locale of ["en", "tr", "es", "id", "pt", "it"]) {
    const key = "journey-analytics-" + locale;
    const page = await preparePage(browser, blockedExternalHosts, { width: 390, height: 844, isMobile: true });
    try {
      await load(page, baseUrl, "/" + locale + "/product");
      await page.evaluate(() => localStorage.removeItem("sismosmart_cookie_consent"));
      await page.reload({ waitUntil: "load" });
      const hero = 'main [data-journey-stage="product_hero_to_pilot"]';
      const footer = 'main [data-journey-stage="product_end_to_pilot"]';
      await activate(page, hero, true);
      await capture(page, locale, []);
      await consent(page, "necessary");
      await activate(page, hero);
      await capture(page, locale, []);
      await page.evaluate(() => localStorage.removeItem("sismosmart_cookie_consent"));
      await page.reload({ waitUntil: "load" });
      await consent(page, "accepted");
      // Programmatic clicks and unknown stage values must not produce events.
      await page.$eval(hero, element => {
        element.addEventListener("click", event => event.preventDefault(), { once: true });
        element.click();
      });
      await page.$eval(hero, element => { element.dataset.journeyStage = "unexpected-stage"; });
      await activate(page, 'main [data-journey-stage="unexpected-stage"]', true);
      await page.$eval('main [data-journey-stage="unexpected-stage"]', element => { element.dataset.journeyStage = "product_hero_to_pilot"; });
      await capture(page, locale, []);
      await activate(page, hero, true);
      await activate(page, footer);
      await capture(page, locale, [[ctaEvent, "product_hero_to_pilot"], [ctaEvent, "product_end_to_pilot"]]);

      // Use the actual CTA and verify its native destination.
      const [response] = await Promise.all([
        page.waitForNavigation({ waitUntil: "load" }),
        page.click(hero),
      ]);
      const path = "/" + locale + "/pilot-program";
      assert.equal(response?.status(), 200);
      assert.equal(new URL(page.url()).pathname, path);
      await page.click('main [data-journey-stage="pilot_to_application"]');
      await capture(page, locale, [[ctaEvent, "pilot_to_application"]]);
      await page.focus(field);
      await page.$eval(field, element => {
        element.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await capture(page, locale, [[ctaEvent, "pilot_to_application"]]);
      await edit(page);
      await edit(page, form + ' input[name="email"]');
      await capture(page, locale, [[ctaEvent, "pilot_to_application"], [startEvent, "pilot_form"]]);

      // Reset consent and reload to test denial before the first edit.
      await page.evaluate(() => localStorage.removeItem("sismosmart_cookie_consent"));
      await page.reload({ waitUntil: "load" });
      await consent(page, "necessary");
      await edit(page);
      await capture(page, locale, []);
      await page.evaluate(() => localStorage.removeItem("sismosmart_cookie_consent"));
      await page.reload({ waitUntil: "load" });
      await consent(page, "accepted");
      await page.$eval("[data-cookie-reset]", element => element.click());
      await edit(page);
      await capture(page, locale, []);
      await consent(page, "accepted");
      await edit(page, form + ' input[name="email"]');
      await capture(page, locale, [[startEvent, "pilot_form"]]);

      // The existing success contract is unchanged. Exercise both outcomes
      // with a page-local fetch fixture; no API or analytics request leaves it.
      if (locale === "en") {
        for (const ok of [false, true]) {
          await page.$eval(form, (element, ok) => {
            const fields = {
              name: "Synthetic Visitor", email: "synthetic@example.invalid",
              organization: "Example", country: "Test", role: "Engineer",
              number_of_buildings: "2", interest_type: "campuses",
              building_type: "campus", message: "Synthetic test message.",
            };
            for (const [key, value] of Object.entries(fields)) element.elements[key].value = value;
            element.elements.consent.checked = true;
            window.__journeyMockCalls = 0;
            const original = window.fetch;
            window.fetch = async (url, options) => {
              if (new URL(url, location.origin).pathname !== "/api/waitlist" || options.method !== "POST") {
                return original(url, options);
              }
              window.__journeyMockCalls++;
              return new Response(JSON.stringify({ ok }), {
                status: ok ? 200 : 503, headers: { "content-type": "application/json" },
              });
            };
            element.requestSubmit();
          }, ok);
          await page.waitForFunction((selector, state) => {
            const element = document.querySelector(selector);
            return element.querySelector("[data-form-status]").dataset.state === state &&
              !element.querySelector('[type="submit"]').disabled;
          }, { timeout: 5000 }, form, ok ? "success" : "error");
          assert.equal(await page.evaluate(() => window.__journeyMockCalls), 1);
          await capture(page, locale, ok ?
            [[startEvent, "pilot_form"], [successEvent, "pilot_program"]] :
            [[startEvent, "pilot_form"]]);
        }
      }
      await page.setJavaScriptEnabled(false);
      await page.goto(baseUrl + "/" + locale + "/product", { waitUntil: "load" });
      const href = await page.$eval(hero, element => element.getAttribute("href"));
      assert.equal(href, path);
      await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click(hero)]);
      assert.equal(new URL(page.url()).pathname, path);
      results.push({ key, locale, path, status: 200 });
    } catch (error) {
      await screenshotFailure(page, key).catch(() => {});
      throw new Error(key + ": " + error.message);
    } finally {
      await page.close();
    }
  }
  for (const [locale, path] of [
    ["en", "/en/guides/building-seismic-monitoring-device"],
    ["tr", "/tr/guides/bina-deprem-sensoru-sismik-izleme"],
  ]) {
    const key = "journey-guide-" + locale;
    const page = await preparePage(browser, blockedExternalHosts, { width: 390, height: 844, isMobile: true });
    try {
      await load(page, baseUrl, path);
      await page.evaluate(() => localStorage.removeItem("sismosmart_cookie_consent"));
      await page.reload({ waitUntil: "load" });
      await consent(page, "accepted");
      await activate(page, '[data-journey-stage="guide_to_product"]', true);
      await capture(page, locale, [[ctaEvent, "guide_to_product"]]);
      await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click('[data-journey-stage="guide_to_product"]')]);
      assert.equal(new URL(page.url()).pathname, "/" + locale + "/product");
      results.push({ key, locale, path, status: 200 });
    } catch (error) {
      await screenshotFailure(page, key).catch(() => {});
      throw new Error(key + ": " + error.message);
    } finally {
      await page.close();
    }
  }
  for (const locale of ["en", "tr"]) {
    const key = "journey-guide-hub-" + locale;
    const path = "/" + locale + "/guides";
    const page = await preparePage(browser, blockedExternalHosts, { width: 390, height: 844, isMobile: true });
    try {
      await load(page, baseUrl, path);
      await page.evaluate(() => localStorage.removeItem("sismosmart_cookie_consent"));
      await page.reload({ waitUntil: "load" });
      await consent(page, "accepted");
      await activate(page, '[data-journey-stage="guide_hub_to_product"]', true);
      await activate(page, '[data-journey-stage="guide_hub_to_pilot"]');
      await capture(page, locale, [[ctaEvent, "guide_hub_to_product"], [ctaEvent, "guide_hub_to_pilot"]]);
      await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click('[data-journey-stage="guide_hub_to_pilot"]')]);
      assert.equal(new URL(page.url()).pathname, "/" + locale + "/pilot-program");
      results.push({ key, locale, path, status: 200 });
    } catch (error) {
      await screenshotFailure(page, key).catch(() => {});
      throw new Error(key + ": " + error.message);
    } finally {
      await page.close();
    }
  }
  return results;
}
