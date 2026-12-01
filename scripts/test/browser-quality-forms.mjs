import { preparePage, screenshotFailure } from "./browser-quality-page.mjs";
import { safeFailureMessage } from "./browser-quality-server.mjs";

export async function chooseNecessaryConsentIfVisible(page) {
  const visible = await page.$eval(
    "[data-cookie-consent]",
    (element) => !element.hidden && element.getBoundingClientRect().width > 0,
  ).catch(() => false);
  if (!visible) return;
  await page.click('[data-cookie-choice="necessary"]');
  await page.waitForFunction(
    () => document.querySelector("[data-cookie-consent]")?.hidden === true,
    { timeout: 5_000 },
  );
}

export async function fillAndSubmit(
  page,
  formSelector,
  fields,
  selects = {},
  { safeFailureMessageImpl = safeFailureMessage } = {},
) {
  for (const [name, value] of Object.entries(fields)) {
    const selector = `${formSelector} [name="${name}"]`;
    await page.waitForSelector(selector, { visible: true });
    await page.type(selector, String(value));
  }
  for (const [name, value] of Object.entries(selects)) {
    await page.select(`${formSelector} [name="${name}"]`, value);
  }
  await page.click(`${formSelector} [name="consent"]`);
  const validity = await page.$eval(formSelector, (form) => ({
    invalid: [...form.elements]
      .filter(
        (element) =>
          typeof element.checkValidity === "function" && !element.checkValidity(),
      )
      .map((element) => element.name || element.type || "unnamed"),
    valid: form.checkValidity(),
  }));
  if (!validity.valid) {
    throw new Error(`Form native validity failed: ${validity.invalid.join(",")}.`);
  }
  const responsePromise = page.waitForResponse(
    (response) => {
      const url = new URL(response.url());
      return (
        url.hostname === "127.0.0.1" &&
        url.pathname.startsWith("/api/") &&
        response.request().method() === "POST"
      );
    },
    { timeout: 15_000 },
  );
  await page.click(`${formSelector} [type="submit"]`);
  let apiResponse;
  try {
    apiResponse = await responsePromise;
  } catch (error) {
    const diagnostic = await page.evaluate((selector) => {
      const form = document.querySelector(selector);
      const status = form?.querySelector("[data-form-status]");
      const submit = form?.querySelector("[type='submit']");
      return {
        handlerInstalled: Boolean(window.__sismosmartJsonForms),
        invalid: form
          ? [...form.elements]
              .filter(
                (element) =>
                  typeof element.checkValidity === "function" &&
                  !element.checkValidity(),
              )
              .map((element) => element.name || element.type || "unnamed")
          : ["form-missing"],
        resources: performance
          .getEntriesByType("resource")
          .map((entry) => entry.name)
          .filter((value) => value.includes("/api/"))
          .map((value) => {
            try {
              return new URL(value, window.location.origin).pathname;
            } catch {
              return "/invalid-url";
            }
          }),
        statusState: status?.dataset.state || null,
        statusText: status?.textContent?.trim() || "",
        submitDisabled: Boolean(submit?.disabled),
      };
    }, formSelector);
    throw new Error(
      `${safeFailureMessageImpl(error)} diagnostic=${JSON.stringify(diagnostic)}`,
    );
  }
  const apiPayload = await apiResponse.json().catch(() => ({}));
  await page.waitForFunction(
    (selector) => {
      const state = document.querySelector(`${selector} [data-form-status]`)
        ?.dataset.state;
      return state === "success" || state === "error";
    },
    { timeout: 15_000 },
    formSelector,
  );
  const formStatus = await page.$eval(
    `${formSelector} [data-form-status]`,
    (element) => ({
      state: element.dataset.state || null,
      text: element.textContent?.trim() || "",
    }),
  );
  if (apiResponse.status() !== 200 || formStatus.state !== "success") {
    throw new Error(
      `Form API status=${apiResponse.status()} code=${apiPayload?.code || "unknown"} state=${formStatus.state} text=${formStatus.text}`,
    );
  }
}

export function validateForwardingRecords(records) {
  if (records.length !== 2) {
    throw new Error(
      `Expected 2 forwarded form records, received ${records.length}.`,
    );
  }
  const contactRecord = records.find((record) => record.route === "contact");
  const pilotRecord = records.find((record) => record.route === "waitlist");
  for (const [label, record] of [
    ["contact", contactRecord],
    ["waitlist", pilotRecord],
  ]) {
    if (
      !record?.authorizationMatches ||
      !record?.contentTypeMatches ||
      !record?.formMatches ||
      record.utmSource !== "ci"
    ) {
      throw new Error(`${label} mock forwarding evidence was incomplete.`);
    }
  }
  if (
    contactRecord.locale !== "en" ||
    contactRecord.source !== "contact-page" ||
    contactRecord.pagePath !== "/en/contact"
  ) {
    throw new Error(
      "Contact forwarding metadata did not match the rendered form.",
    );
  }
  if (
    pilotRecord.locale !== "tr" ||
    pilotRecord.source !== "pilot-program" ||
    pilotRecord.pagePath !== "/tr/pilot-program"
  ) {
    throw new Error(
      "Pilot forwarding metadata did not match the rendered form.",
    );
  }
}

export async function runFormScenarios({
  baseUrl,
  blockedExternalHosts,
  browser,
  chooseNecessaryConsentIfVisibleImpl = chooseNecessaryConsentIfVisible,
  fillAndSubmitImpl = fillAndSubmit,
  preparePageImpl = preparePage,
  records,
  screenshotFailureImpl = screenshotFailure,
}) {
  const results = [];

  const contact = await preparePageImpl(browser, blockedExternalHosts, {
    height: 900,
    width: 1440,
  });
  try {
    await contact.goto(`${baseUrl}/en/contact?utm_source=ci`, {
      waitUntil: "domcontentloaded",
    });
    await chooseNecessaryConsentIfVisibleImpl(contact);
    await fillAndSubmitImpl(contact, 'form[data-analytics-form="contact"]', {
      email: "browser-contact@example.com",
      message: "Synthetic browser message for local mock validation only.",
      name: "Browser Contact Test",
      subject: "Local browser integration",
    });
    results.push({
      key: "contact-form",
      locale: "en",
      path: "/en/contact",
      status: 200,
    });
  } catch (error) {
    await screenshotFailureImpl(contact, "contact-form").catch(() => {});
    throw error;
  } finally {
    await contact.close();
  }

  const pilot = await preparePageImpl(browser, blockedExternalHosts, {
    height: 900,
    width: 1440,
  });
  try {
    await pilot.goto(`${baseUrl}/tr/pilot-program?utm_source=ci`, {
      waitUntil: "domcontentloaded",
    });
    await chooseNecessaryConsentIfVisibleImpl(pilot);
    await fillAndSubmitImpl(
      pilot,
      'form[data-analytics-form="pilot_program"]',
      {
        country: "Türkiye",
        email: "browser-pilot@example.com",
        message: "Yalnızca yerel mock doğrulaması için sentetik bina notu.",
        name: "Browser Pilot Test",
        number_of_buildings: "3",
        organization: "Example Test Organization",
        role: "Test Engineer",
      },
      {
        building_type: "campus",
        interest_type: "campuses",
      },
    );
    results.push({
      key: "pilot-form",
      locale: "tr",
      path: "/tr/pilot-program",
      status: 200,
    });
  } catch (error) {
    await screenshotFailureImpl(pilot, "pilot-form").catch(() => {});
    throw error;
  } finally {
    await pilot.close();
  }

  validateForwardingRecords(records);
  return results;
}

const publicFormCases = [
  { key: "contact", path: "/en/contact", locale: "en", selector: 'form[data-analytics-form="contact"]', fields: { name: "Synthetic Visitor", email: "synthetic@example.invalid", subject: "Test subject", message: "Synthetic test message." } },
  { key: "waitlist", path: "/en", locale: "en", selector: 'form[data-analytics-form="waitlist"]', fields: { email: "synthetic@example.invalid" } },
  { key: "pilot", path: "/tr/pilot-program", locale: "tr", selector: 'form[data-analytics-form="pilot_program"]', fields: { name: "Synthetic Visitor", email: "synthetic@example.invalid", organization: "Example", country: "Test", role: "Engineer", number_of_buildings: "2", interest_type: "campuses", building_type: "campus", message: "Synthetic test message." } },
];

export async function runFormReliabilityScenarios({ baseUrl, blockedExternalHosts, browser }) {
  const results = [];
  for (const scenario of publicFormCases) {
    const page = await preparePage(browser, blockedExternalHosts, { width: 390, height: 844, isMobile: true });
    try {
      await page.setJavaScriptEnabled(false);
      await page.goto(baseUrl + scenario.path, { waitUntil: "domcontentloaded" });
      const fallback = await page.$eval(scenario.selector, (form) => ({
        post: form.method === "post",
        disabled: form.querySelector('[type="submit"]').disabled,
        alternative: Boolean(form.querySelector("[data-form-fallback] a[href^='mailto:']") && !form.querySelector("[data-form-fallback]").hidden),
      }));
      if (!fallback.post || !fallback.disabled || !fallback.alternative) {
        throw new Error(scenario.key + ": unsafe or unusable no-JavaScript fallback.");
      }

      await page.setJavaScriptEnabled(true);
      await page.reload({ waitUntil: "domcontentloaded" });
      await chooseNecessaryConsentIfVisible(page);
      const ready = await page.$eval(scenario.selector, (form) =>
        !form.querySelector('[type="submit"]').disabled && form.querySelector("[data-form-fallback]").hidden);
      if (!ready) throw new Error(scenario.key + ": JavaScript did not enable the form.");

      // Intercept in the browser itself. No synthetic submissions leave this page.
      await page.evaluate((selector, fields) => {
        const form = document.querySelector(selector);
        for (const [key, value] of Object.entries(fields)) form.elements[key].value = value;
        form.elements.consent.checked = true;
        window.__testFormRequests = 0;
        window.fetch = async () => {
          window.__testFormRequests++;
          await new Promise((resolve) => setTimeout(resolve, 25));
          return new Response(JSON.stringify({ ok: false }), { status: 200, headers: { "content-type": "application/json" } });
        };
        form.requestSubmit();
        form.requestSubmit();
      }, scenario.selector, scenario.fields);
      await page.waitForFunction((selector) => document.querySelector(selector + " [data-form-status]").dataset.state, { timeout: 5000 }, scenario.selector);
      const failed = await page.$eval(scenario.selector, (form) => ({
        state: form.querySelector("[data-form-status]").dataset.state,
        email: form.elements.email.value,
        disabled: form.querySelector('[type="submit"]').disabled,
        requests: window.__testFormRequests,
      }));
      if (failed.state !== "error" || failed.email !== scenario.fields.email || failed.disabled || failed.requests !== 1) {
        throw new Error(scenario.key + ": false success, lost input or duplicate submission.");
      }

      if (scenario.key === "contact") {
        for (const kind of ["html", "malformed", "timeout"]) {
          await page.evaluate((selector, kind) => {
            const form = document.querySelector(selector);
            window.fetch = async (_url, options) => {
              if (kind === "html") return new Response("<html>Unexpected</html>", { status: 200, headers: { "content-type": "text/html" } });
              if (kind === "malformed") return new Response("{", { status: 200, headers: { "content-type": "application/json" } });
              window.__testTimeoutSignal = options.signal;
              if (!options.signal) throw new Error("No abort signal");
              return new Promise((_resolve, reject) => {
                if (options.signal.aborted) reject(options.signal.reason);
                else options.signal.addEventListener("abort", () => reject(options.signal.reason), { once: true });
              });
            };
            // Keep the real cancellation path but shorten the timer in the fixture.
            if (kind === "timeout") {
              const originalTimeout = AbortSignal.timeout.bind(AbortSignal);
              AbortSignal.timeout = () => originalTimeout(50);
            }
            form.requestSubmit();
          }, scenario.selector, kind);
          await page.waitForFunction((selector) => {
            const form = document.querySelector(selector);
            return form.querySelector("[data-form-status]").dataset.state === "error" && !form.querySelector('[type="submit"]').disabled;
          }, { timeout: 5000 }, scenario.selector);
          const email = await page.$eval(scenario.selector, (form) => form.elements.email.value);
          if (email !== scenario.fields.email) throw new Error("Contact input lost after " + kind + ".");
          if (kind === "timeout" && !(await page.evaluate(() => window.__testTimeoutSignal?.aborted === true))) throw new Error("Contact timeout did not abort the request.");
        }
      }
      results.push({ key: scenario.key + "-form-reliability", locale: scenario.locale, path: scenario.path, status: 200 });
    } catch (error) {
      await screenshotFailure(page, scenario.key + "-form-reliability").catch(() => {});
      throw error;
    } finally {
      await page.close();
    }
  }
  return results;
}

export async function runContactValidationScenarios({ baseUrl, blockedExternalHosts, browser }) {
  const results = [];
  for (const locale of ["en", "tr", "es", "id", "pt", "it"]) {
    const key = "contact-validation-" + locale;
    const selector = 'form[data-analytics-form="contact"]';
    const page = await preparePage(browser, blockedExternalHosts, { width: 320, height: 700, isMobile: true });
    try {
      await page.goto(baseUrl + "/" + locale + "/contact", { waitUntil: "networkidle2" });
      await chooseNecessaryConsentIfVisible(page);
      await page.evaluate(async () => { await document.fonts.ready; });
      await page.waitForFunction(s => !document.querySelector(s + ' [type="submit"]').disabled, { timeout: 5000 }, selector);
      const metadata = await page.$eval(selector, form => Object.fromEntries(["name", "email", "subject", "message"].map(name => {
        const input = form.elements[name];
        const hint = document.getElementById(input.getAttribute("aria-describedby"));
        return [name, [input.minLength, input.maxLength, Boolean(hint?.textContent.trim())]];
      })));
      if (JSON.stringify(metadata) !== JSON.stringify({ name: [2,160,true], email: [-1,320,true], subject: [2,180,true], message: [10,3000,true] })) {
        throw new Error("Contact length constraints or associated hints missing");
      }
      await page.evaluate(() => {
        window.__contactRequests = 0;
        window.fetch = async () => {
          window.__contactRequests++;
          return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "content-type": "application/json" } });
        };
      });
      const fields = { name: "A", email: "synthetic@example.invalid", subject: "Test", message: "Synthetic message" };
      for (const [name, value] of Object.entries(fields)) {
        const input = selector + ' [name="' + name + '"]';
        await page.waitForSelector(input, { visible: true });
        await page.type(input, value);
      }
      await page.focus(selector + ' [name="consent"]');
      await page.keyboard.press("Space");
      const submit = selector + ' [type="submit"]';
      async function expectInvalid(name) {
        await page.focus(submit);
        await page.keyboard.press("Enter");
        await page.waitForFunction((s, n) => {
          const input = document.querySelector(s).elements[n];
          const rect = input.getBoundingClientRect();
          const header = document.querySelector("header").getBoundingClientRect();
          return document.activeElement === input && !input.validity.valid && Boolean(input.validationMessage) &&
            rect.top >= header.bottom && rect.bottom <= innerHeight;
        }, { timeout: 5000 }, selector, name);
        if (await page.evaluate(() => window.__contactRequests) !== 0) throw new Error("Invalid contact request sent");
      }
      async function replace(name, value) {
        const input = selector + ' [name="' + name + '"]';
        await page.focus(input);
        await page.keyboard.down("Control");
        try { await page.keyboard.press("A"); } finally { await page.keyboard.up("Control"); }
        await page.type(input, value);
      }
      // Text insertion uses the browser's actual editing path, including maxlength.
      for (const [name, max] of [["name", 160], ["subject", 180], ["message", 3000]]) {
        const input = selector + ' [name="' + name + '"]';
        await page.focus(input);
        await page.keyboard.down("Control");
        try { await page.keyboard.press("A"); } finally { await page.keyboard.up("Control"); }
        await page.keyboard.sendCharacter("x".repeat(max + 1));
        if (await page.$eval(input, element => element.value.length) !== max) {
          throw new Error("Maximum length not enforced for " + name);
        }
      }
      await replace("name", "A");
      await replace("subject", "Test");
      await replace("message", "Synthetic message");
      await expectInvalid("name");
      await replace("name", "Ada");
      await replace("subject", "   ");
      await expectInvalid("subject");
      await replace("subject", "Pilot");
      await replace("message", "  short  ");
      await expectInvalid("message");
      await replace("message", "A valid synthetic message.");
      await page.focus(submit);
      await page.keyboard.press("Enter");
      await page.waitForFunction(s => document.querySelector(s + " [data-form-status]").dataset.state === "success", { timeout: 5000 }, selector);
      if (await page.evaluate(() => window.__contactRequests) !== 1) throw new Error("Corrected contact request not sent exactly once");
      results.push({ key, locale, path: "/" + locale + "/contact", status: 200, viewport: "320x700" });
    } catch (error) {
      await screenshotFailure(page, key).catch(() => {});
      throw new Error(key + ": " + error.message);
    } finally {
      await page.close();
    }
  }
  return results;
}

export async function runPilotValidationScenarios({ baseUrl, blockedExternalHosts, browser }) {
  const results = [];
  for (const locale of ["en", "tr", "es", "id", "pt", "it"]) {
    const key = "pilot-validation-" + locale;
    const selector = 'form[data-analytics-form="pilot_program"]';
    const page = await preparePage(browser, blockedExternalHosts, { width: 320, height: 700, isMobile: true });
    let stage = "load";
    const networkWrites = [];
    page.on("request", request => {
      if (!["GET", "HEAD"].includes(request.method())) {
        networkWrites.push({ method: request.method(), path: new URL(request.url()).pathname });
      }
    });
    try {
      await page.goto(baseUrl + "/" + locale + "/pilot-program", { waitUntil: "networkidle2" });
      await chooseNecessaryConsentIfVisible(page);
      await page.waitForFunction(s => !document.querySelector(s + ' [type="submit"]').disabled, { timeout: 5000 }, selector);
      const metadata = await page.$eval(selector, form => {
        const fields = Object.fromEntries(["name", "email", "organization", "country", "role", "message"].map(name => {
          const e = form.elements[name];
          return [name, [e.minLength, e.maxLength, Boolean(document.getElementById(e.getAttribute("aria-describedby"))?.textContent.trim())]];
        }));
        const count = form.elements.number_of_buildings;
        return { fields, count: [count.min, count.max, count.step, Boolean(document.getElementById(count.getAttribute("aria-describedby"))?.textContent.trim())] };
      });
      if (JSON.stringify(metadata) !== JSON.stringify({ fields: { name: [1,500,true], email: [-1,320,true], organization: [1,500,true], country: [1,500,true], role: [1,500,true], message: [1,3000,true] }, count: ["1","100000","1",true] })) {
        throw new Error("Pilot field limits or associated hints missing");
      }
      await page.evaluate((selector) => {
        const form = document.querySelector(selector);
        window.__pilotRequests = [];
        window.fetch = async (url, options) => {
          const target = new URL(url, location.href);
          const path = target.pathname;
          const method = options?.method || "GET";
          // Capture only the expected synthetic pilot request. Never forward.
          const record = { path, method, payload: null };
          window.__pilotRequests.push(record);
          try { record.payload = JSON.parse(options?.body || "null"); } catch { return new Response(null, { status: 400 }); }
          if (target.origin !== location.origin || path !== new URL(form.dataset.endpoint, location.href).pathname || method !== "POST") {
            return new Response(null, { status: 400 });
          }
          return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "content-type": "application/json" } });
        };
      }, selector);
      // A focus change during keyboard automation can silently truncate input.
      // Check the actual DOM value, not just the value sent to the keyboard.
      async function expectValue(name, value) {
        const actual = await page.$eval(selector, (form, name) => form.elements[name].value, name);
        if (actual !== value) {
          throw new Error("Input mismatch for " + name + " (expected length " + value.length + ", actual length " + actual.length + ")");
        }
      }
      const fields = { name: "Ada", email: "synthetic@example.invalid", organization: "   ", country: "Test", role: "Engineer", number_of_buildings: "100001", message: "Synthetic message" };
      for (const [name, value] of Object.entries(fields)) {
        const input = selector + ' [name="' + name + '"]';
        await page.waitForSelector(input, { visible: true });
        stage = "initial-" + name;
        await page.type(input, value);
        await expectValue(name, value);
      }
      await page.select(selector + ' [name="interest_type"]', "campuses");
      await page.select(selector + ' [name="building_type"]', "campus");
      await page.focus(selector + ' [name="consent"]');
      await page.keyboard.press("Space");
      const submit = selector + ' [type="submit"]';
      async function replace(name, value) {
        stage = "edit-" + name;
        await page.focus(selector + ' [name="' + name + '"]');
        await page.keyboard.down("Control");
        try { await page.keyboard.press("A"); } finally { await page.keyboard.up("Control"); }
        await page.keyboard.type(value);
        await expectValue(name, value);
      }
      async function expectInvalid(name, value) {
        stage = "invalid-" + name + "-" + (name === "number_of_buildings" ? value : "whitespace");
        await expectValue(name, value);
        const precondition = await page.$eval(selector, (form, name) => ({
          firstInvalid: [...form.elements].find(element => element.willValidate && !element.validity.valid)?.name,
          valid: form.elements[name].validity.valid,
          requests: window.__pilotRequests.length,
        }), name);
        if (precondition.valid || precondition.firstInvalid !== name || precondition.requests !== 0 || networkWrites.length) {
          throw new Error("Invalid submission precondition: " + JSON.stringify(precondition));
        }
        await page.focus(submit);
        await page.keyboard.press("Enter");
        await page.waitForFunction((s, n) => {
          const input = document.querySelector(s).elements[n];
          const rect = input.getBoundingClientRect();
          return document.activeElement === input && !input.validity.valid &&
            Boolean(input.validationMessage) && rect.top >= document.querySelector("header").getBoundingClientRect().bottom && rect.bottom <= innerHeight;
        }, { timeout: 5000 }, selector, name);
        if (networkWrites.length || await page.evaluate(() => window.__pilotRequests.length) !== 0) throw new Error("Invalid pilot request sent");
      }
      for (const [name, max] of [["name", 500], ["message", 3000]]) {
        const input = selector + ' [name="' + name + '"]';
        await page.focus(input);
        await page.keyboard.down("Control");
        try { await page.keyboard.press("A"); } finally { await page.keyboard.up("Control"); }
        await page.keyboard.sendCharacter("x".repeat(max + 1));
        if (await page.$eval(input, element => element.value.length) !== max) {
          throw new Error("Maximum length not enforced for " + name);
        }
      }
      await replace("name", "Ada");
      await replace("message", "Synthetic message");
      await expectInvalid("organization", "   ");
      await replace("organization", "Example");
      await expectInvalid("number_of_buildings", "100001");
      await replace("number_of_buildings", "0");
      await expectInvalid("number_of_buildings", "0");
      await replace("number_of_buildings", "1.5");
      await expectInvalid("number_of_buildings", "1.5");
      await replace("number_of_buildings", "100000");
      await replace("message", "   ");
      await expectInvalid("message", "   ");
      await replace("message", "Synthetic message");
      stage = "corrected-submit";
      const expected = { ...fields, organization: "Example", number_of_buildings: "100000", interest_type: "campuses", building_type: "campus" };
      for (const [name, value] of Object.entries(expected)) await expectValue(name, value);
      const ready = await page.$eval(selector, form =>
        form.elements.consent.checked && [...form.elements].every(element => !element.willValidate || element.validity.valid) &&
        window.__pilotRequests.length === 0);
      if (!ready || networkWrites.length) throw new Error("Corrected pilot form not ready");
      await page.focus(submit);
      await page.keyboard.press("Enter");
      await page.waitForFunction(s => document.querySelector(s + " [data-form-status]").dataset.state === "success", { timeout: 5000 }, selector);
      const requests = await page.evaluate(() => window.__pilotRequests);
      if (networkWrites.length || requests.length !== 1 || requests[0].method !== "POST" ||
          requests[0].path !== "/api/waitlist" || requests[0].payload?.consent !== true ||
          requests[0].payload?.source !== "pilot-program" || requests[0].payload?.locale !== locale ||
          Object.entries(expected).some(([name, value]) => requests[0].payload?.[name] !== (name === "number_of_buildings" ? Number(value) : value))) {
        throw new Error("Corrected pilot request did not match expected synthetic payload exactly once");
      }
      results.push({ key, locale, path: "/" + locale + "/pilot-program", status: 200, viewport: "320x700" });
    } catch (error) {
      await screenshotFailure(page, key).catch(() => {});
      const diagnostic = await page.$eval(selector, form => ({
        active: document.activeElement?.name || document.activeElement?.tagName,
        firstInvalid: [...form.elements].find(element => element.willValidate && !element.validity.valid)?.name,
        requests: window.__pilotRequests?.length,
        headerBottom: document.querySelector("header").getBoundingClientRect().bottom,
        fields: ["organization", "number_of_buildings", "message"].map(name => {
          const element = form.elements[name];
          const rect = element.getBoundingClientRect();
          return { name, length: element.value.length, trimmedLength: element.value.trim().length,
            valid: element.validity.valid, top: Math.round(rect.top), bottom: Math.round(rect.bottom) };
        }),
      })).catch(() => null);
      throw new Error(key + " [" + stage + "]: " + error.message + "; " + JSON.stringify({ diagnostic, networkWrites }));
    } finally {
      await page.close();
    }
  }
  return results;
}

// Privacy review must not discard a draft or toggle the consent checkbox.
export async function runFormPrivacyScenarios({ baseUrl, blockedExternalHosts, browser }) {
  const results = [];
  const notices = {
    en: "opens in a new tab",
    tr: "yeni sekmede açılır",
    es: "se abre en una pestaña nueva",
    id: "dibuka di tab baru",
    pt: "abre num novo separador",
    it: "si apre in una nuova scheda",
  };
  for (const locale of Object.keys(notices)) {
    const privacyUrl = baseUrl + "/" + locale + "/privacy";
    const policy = await fetch(privacyUrl);
    if (policy.status !== 200) throw new Error("Privacy policy unavailable: " + locale);
    for (const [suffix, kind] of [["", "waitlist"], ["/contact", "contact"], ["/pilot-program", "pilot_program"]]) {
      const path = "/" + locale + suffix;
      const key = "form-privacy-" + locale + "-" + kind;
      const selector = 'form[data-analytics-form="' + kind + '"]';
      const page = await preparePage(browser, blockedExternalHosts, { width: 390, height: 844 });
      let popup;
      try {
        const response = await page.goto(baseUrl + path, { waitUntil: "domcontentloaded" });
        if (response?.status() !== 200) throw new Error("Form page unavailable");
        await chooseNecessaryConsentIfVisible(page);
        const evidence = await page.$eval(selector, (form, expectedUrl, notice) => {
          const links = form.querySelectorAll("[data-form-privacy]");
          const link = links[0];
          const consent = form.elements.consent;
          return links.length === 1 && link instanceof HTMLAnchorElement &&
            link.href === expectedUrl && link.target === "_blank" &&
            link.relList.contains("noopener") && link.textContent.includes(notice) &&
            !link.closest("label") && link.getBoundingClientRect().height > 0 &&
            consent.required && !consent.checked;
        }, privacyUrl, notices[locale]);
        if (!evidence) throw new Error("Missing independent localized privacy link or consent changed");
        await page.type(selector + ' [name="email"]', "draft@example.invalid");
        await page.focus(selector + ' [name="consent"]');
        await page.keyboard.press("Tab");
        if (!await page.evaluate(s => document.activeElement?.matches(s + " [data-form-privacy]"), selector)) {
          throw new Error("Privacy link not reachable after consent by keyboard");
        }
        // Exercise real keyboard activation once for each form type. All
        // locales above still have their exact destination, label and focus checked.
        if (locale === "tr") {
          const [target] = await Promise.all([
            browser.waitForTarget(t => t.type() === "page" && t.url() === privacyUrl, { timeout: 10_000 }),
            page.keyboard.press("Enter"),
          ]);
          popup = await target.page();
          if (!popup) throw new Error("Privacy tab did not open");
          await popup.waitForFunction(l => document.documentElement.lang === l && Boolean(document.querySelector("main h1")), { timeout: 10_000 }, locale);
          if (!await popup.evaluate(() => window.opener === null)) throw new Error("Privacy tab retained opener");
        }
        const preserved = await page.$eval(selector, (form, expectedPath) =>
          location.pathname === expectedPath && form.elements.email.value === "draft@example.invalid" &&
          form.elements.consent.required && !form.elements.consent.checked, path);
        if (!preserved) throw new Error("Draft or consent changed during privacy review");
        results.push({ key, locale, path, status: 200, viewport: "390x844" });
      } catch (error) {
        await screenshotFailure(page, key).catch(() => {});
        throw new Error(key + ": " + error.message);
      } finally {
        if (popup) await popup.close();
        await page.close();
      }
    }
  }
  return results;
}
