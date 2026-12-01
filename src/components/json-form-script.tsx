const scriptId = "sismosmart-json-form-script";

const script = `
(() => {
  function enableForms() {
    for (const form of document.querySelectorAll("[data-json-form]")) {
      if (form.dataset.jsonReady === "true") continue;
      const submit = form.querySelector("[type='submit']");
      const fallback = form.querySelector("[data-form-fallback]");
      if (submit) submit.disabled = false;
      if (fallback) fallback.hidden = true;
      form.dataset.jsonReady = "true";
    }
  }

  if (window.__sismosmartJsonForms) {
    enableForms();
    return;
  }

  const inFlight = new WeakSet();

  function setStatus(form, type, message, shouldFocus) {
    const status = form.querySelector("[data-form-status]");
    if (!status) return;
    status.hidden = !message;
    status.textContent = message || "";
    status.dataset.state = type || "";
    if (shouldFocus && message && typeof status.focus === "function") {
      status.focus();
    }
  }

  // Native minlength counts whitespace; the API validates trimmed text.
  // Scope the extra check to explicitly annotated text fields.
  function checkTextLength(field) {
    const message = field.dataset.formLengthMessage;
    if (!message) return;
    const length = field.value.trim().length;
    const tooShort = field.value !== "" && field.minLength >= 0 && length < field.minLength;
    const tooLong = field.maxLength >= 0 && length > field.maxLength;
    field.setCustomValidity(tooShort || tooLong ? message : "");
  }

  for (const type of ["input", "change"]) {
    document.addEventListener(type, (event) => {
      const field = event.target;
      if (field instanceof HTMLElement && field.matches("[data-form-length-message]")) {
        checkTextLength(field);
      }
    });
  }
  // Native validation may focus an input beneath the sticky site header.
  // After the browser chooses the first invalid field, expose that field.
  document.addEventListener("invalid", (event) => {
    const field = event.target;
    if (!(field instanceof HTMLElement) || !field.matches("[data-form-length-message], [data-form-validation-focus]")) return;
    requestAnimationFrame(() => {
      if (document.activeElement !== field || field.validity.valid) return;
      const rect = field.getBoundingClientRect();
      const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom || 0;
      if (rect.top < headerBottom || rect.bottom > window.innerHeight) {
        field.scrollIntoView({ block: "center", behavior: "instant" });
      }
    });
  }, true);
  document.addEventListener("reset", (event) => {
    const form = event.target;
    if (form instanceof HTMLFormElement) {
      for (const field of form.querySelectorAll("[data-form-length-message]")) {
        field.setCustomValidity("");
      }
    }
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches("[data-json-form]")) {
      return;
    }

    event.preventDefault();
    if (inFlight.has(form)) return;

    const endpoint = form.dataset.endpoint;
    if (!endpoint) {
      setStatus(form, "error", form.dataset.missingEndpoint || form.dataset.error || "", true);
      return;
    }

    for (const field of form.querySelectorAll("[data-form-length-message]")) {
      checkTextLength(field);
    }
    if (!form.reportValidity()) return;

    inFlight.add(form);
    const submit = form.querySelector("[type='submit']");
    const loadingLabel = form.dataset.loading || submit?.textContent || "";
    const idleLabel = submit?.dataset.idleLabel || submit?.textContent || "";
    if (submit) {
      submit.disabled = true;
      submit.textContent = loadingLabel;
    }
    setStatus(form, "", "");

    try {
      const data = Object.fromEntries(new FormData(form).entries());
      if ("consent" in data) data.consent = true;
      if (data.number_of_buildings === "") delete data.number_of_buildings;
      if (data.number_of_buildings) data.number_of_buildings = Number(data.number_of_buildings);

      data.path = window.location.pathname;
      const search = new URLSearchParams(window.location.search);
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((key) => {
        const value = search.get(key);
        if (value) data[key] = value;
      });

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        redirect: "error",
        signal: AbortSignal.timeout(15_000),
      });

      let responseData = null;
      const contentType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
      if (contentType === "application/json") {
        responseData = await response.json().catch(() => null);
      }

      if (!response.ok || responseData?.ok !== true) {
        const code = responseData?.code;
        const byCode = {
          FORM_ENDPOINT_MISSING: form.dataset.missingEndpoint,
          RATE_LIMITED: form.dataset.rateLimited,
        };
        const message = byCode[code] || form.dataset.error;
        setStatus(form, "error", message || "", true);
        return;
      }

      form.reset();
      setStatus(form, "success", form.dataset.success || "", true);
      try {
        const analytics = window.__sismosmartAnalytics;
        analytics?.track(analytics.eventNames?.formSuccess || "sismosmart_form_success", {
          form_type: form.dataset.analyticsForm || "unknown",
          locale: document.documentElement.lang || "unknown",
          page_path: window.location.pathname,
        });
      } catch {
        // Analytics is best effort and must not change the delivery outcome.
      }
    } catch {
      setStatus(form, "error", form.dataset.error || "", true);
    } finally {
      inFlight.delete(form);
      if (submit) {
        submit.disabled = false;
        submit.textContent = idleLabel;
      }
    }
  });

  window.__sismosmartJsonForms = true;
  enableForms();
})();
`;

export function JsonFormScript() {
  return (
    <script
      id={scriptId}
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
