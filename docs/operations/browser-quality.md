# Browser and accessibility quality gate

## Purpose

`npm run test:browser` validates the production Next.js build in a real pinned Chrome Headless Shell browser without using production endpoints, credentials, or user data. The same gate runs as `ci/browser` inside the main CI workflow.

## Covered behavior

The audit exercises all six supported locales (en, tr, es, id, pt, it)
at 1440 × 900 desktop, 390 × 844 mobile and 320 × 700 narrow mobile
viewports. The 24 essential localized routes produce 72 page/viewport checks:

- locale homepage, product, contact and pilot-program in each locale;

Two additional desktop guide checks and the interaction cases
remain in the suite:
- `/en/guides`;
- `/tr/guides/bina-deprem-sensoru-sismik-izleme`;
- navigation from the English home page to the localized product page;
- locale switching while preserving the current route;
- cookie consent necessary-only selection and reset;
- keyboard-only skip navigation and mobile menu focus, wrapping and Escape dismissal in all six locales;
- mobile menu reading-position preservation, interrupted activation, and a native disclosure when JavaScript is disabled, including a deliberately blocked stylesheet;
- product-to-pilot navigation and application-anchor keyboard focus;
- localized contact and pilot field limits, associated hints, invalid-field focus, and corrected synthetic request handling;
- contact and pilot form submission through the real local API routes, plus simulated failure and retry scenarios.

Form submissions use synthetic `example.com` identities and a loopback mock receiver. The mock keeps only booleans and selected non-sensitive metadata needed to prove route, locale, source, path, and UTM propagation. It never writes raw request bodies, cookies, IP addresses, endpoint values, or tokens to the report.

## Browser and network boundary

The supported browser revision is Chrome Headless Shell `150.0.7871.24`, installed under the ignored repository-local `.cache/puppeteer` directory. CI installs its Linux runtime dependencies through the browser installer.

The application and mock receiver bind to ephemeral loopback ports. Browser request interception allows loopback HTTP only and aborts external analytics, font, or third-party requests. The production environment and GitHub deployment environments are not referenced.

## Accessibility and layout policy

For every representative page, the gate verifies:

- the document language matches the locale, including the raw server-rendered HTML and a separate script-disabled check for all 26 representative routes;
- the default redirect, English global 404 and localized recovery responses for invalid locale-shaped page and guide URLs remain usable without JavaScript, including keyboard recovery, correct status and document language;
- no axe-core `serious` or `critical` violation exists for WCAG 2.0, 2.1 and supported 2.2 A/AA tags (including target size);
- no duplicate DOM ID exists;
- `main#content` and the first `h1` are visible and non-zero sized;
- horizontal overflow does not exceed one CSS pixel;
- horizontally scrollable comparison content is keyboard reachable.

Minor or moderate axe observations remain visible in the JSON report but are not treated as equivalent to serious or critical failures. Duplicate IDs and responsive overflow are checked separately from axe so regressions cannot disappear through rule configuration.

This is representative automated acceptance, not full WCAG conformance. The six automated keyboard journeys and 320 CSS pixel layout checks cover representative tasks only. Screen-reader behavior, broader manual keyboard journeys, zoom, high contrast, real mobile hardware, and production delivery need independent evidence. CSP remains enabled for application behavior; the local axe bundle is evaluated only through the test automation context.

## Artifacts and privacy

The safe result is written to `.artifacts/browser-quality/result.json` with restrictive file permissions. A full-page screenshot is created only for a failing scenario. CI uploads that failure directory for three days; upload failure is non-blocking and cannot change the browser gate result.

The safe log line begins with `BROWSER_QUALITY_SAFE` and contains only scenario keys, route paths, locale, status, aggregate accessibility/layout evidence, and sanitized mock-forwarding evidence.

## Local use

From the repository root on Linux or WSL 2, use the Node.js version pinned in [`.nvmrc`](../../.nvmrc). Install it with `nvm install` and activate it with `nvm use` if needed. The following build-time analytics identifiers are synthetic fixtures; do not substitute production credentials. Run the entire sequence because the consent scenario requires the analytics-enabled build.

```bash
npm ci
npm run browser:install
NEXT_PUBLIC_ANALYTICS_ENABLED=true \
NEXT_PUBLIC_GA_ID=G-BROWSERTEST \
NEXT_PUBLIC_GTM_ID=GTM-BROWSERTEST \
NEXT_PUBLIC_CLARITY_ID=BROWSERTEST \
npm run build
npm run test:browser
```

Linux hosts need the standard Chrome Headless Shell runtime libraries. The GitHub runner installs them automatically; restricted local agents may provide them through an external `LD_LIBRARY_PATH` without changing the repository or system package database.

## Failure triage

1. Read the `BROWSER_QUALITY_SAFE` line and identify the failing scenario and axe rule ID or form diagnostic.
2. Inspect the matching screenshot under `.artifacts/browser-quality/` when present.
3. Reproduce only the failing scenario locally; do not weaken the WCAG severity, duplicate-ID, document-language, or overflow assertions to make CI green.
4. For form failures, verify actual edited field values, first invalid control, focus/geometry, cookie-banner state, API response code, local mock evidence, and forwarding policy in [form runtime](form-runtime.md). Pilot validation diagnostics include the failed stage, active element, field validity/length and geometry, and unexpected network-write evidence. A lost focus or wrong input must fail before submission; do not retry until the observed cause is understood.
5. Fix the product or runner defect with a regression test, then rerun the complete browser gate and normal test suite.


## Public CDN delivery check

After a successful guarded production deployment, run:

```bash
npm run ops:public-delivery
```

This separate, on-demand HTTP check targets only the fixed public HTTPS site;
it requires no credentials, browser install, production configuration or
local application server. It sends only GET/HEAD requests, refuses arbitrary
redirects (one same-origin RSC cache-key redirect is allowed), and reports
bounded case identifiers and failure classes without dumping headers or bodies.
It shares the origin negotiation matrix but applies an explicit CDN profile:

- HTML/RSC retain no-store and Vary protection; dynamic responses must not
  report shared-cache reuse. Markdown retains Accept variation and revalidation.
- Static images require positive freshness and recognized Cloudflare cache
  evidence, not a literal `public` directive. A MISS is not a measured HIT.
- Localized recovery documents preserve 404, language, six home links,
  security/cache headers and HEAD behavior. The controlled HTML check permits
  only the known optional external Cloudflare Web Analytics beacon; origin
  markup remains script-free.

See Cloudflare's [origin cache control](https://developers.cloudflare.com/cache/concepts/cache-control/)
and [RUM beacon documentation](https://developers.cloudflare.com/speed/observatory/rum-beacon/).
This is an HTTP contract check, not a browser keyboard/AT test, privacy/consent
audit, or proof of every CDN location's cache behavior. It does not replace the
strict local browser gate, the transactional deployment verifier, or the
existing scheduled Public Health check. No CDN settings or schedule are changed.
