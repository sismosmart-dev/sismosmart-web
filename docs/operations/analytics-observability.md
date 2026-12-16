# Analytics and consent observability

## Scope

This runbook covers the production GA4, Google Tag Manager, Microsoft Clarity, Search Console, consent, and form-success event configuration for `sismosmart.com`.

## Canonical configuration

Public resource identifiers are not credentials. Their canonical public source is `config/analytics.json`. The one production configuration is Doppler project `sismosmart-web`, config `main`; environment values from that config may override committed public identifiers for controlled diagnostics. `npm run ops:status` reports the source of each value without printing unredacted identifiers.

Production and CI explicitly set `NEXT_PUBLIC_ANALYTICS_ENABLED=true`. The project has no staging target, so only production and local test traffic are relevant.

## Secret credentials

Google OAuth refresh token credentials, optional service-account credentials, Measurement Protocol authentication, and Clarity credentials remain in Doppler `main`. GitHub stores only the reviewed, config-scoped bootstrap secret `DOPPLER_TOKEN_PRD`; it does not duplicate the individual analytics credential inventory.

Use read-only Google scopes for routine status and audit operations. Edit or publish scopes are only appropriate for an explicit administrative operation. Rotate OAuth client secrets and refresh tokens after suspected exposure, operator removal, or at least annually. Revoke the old token only after the replacement passes `ops:ga`, `ops:gtm`, and `ops:search-console` status checks.

## Tag ownership

GTM owns the production container bootstrap and the configured Clarity tag. The current GTM workspace does not contain a GA4 tag, so the application queues exactly one consented GA `config` command before loading the container. Direct `gtag.js` and direct Clarity loading remain fallback paths when GTM is not configured.

The observability audit treats one GA config command plus one or two mirrored transport beacons as one logical `page_view`. Duplicate config commands and unbounded beacon fanout remain blocking.

## Consent model

Before any analytics loader is inserted, the application initializes Google consent with all storage categories denied. The banner supports:

- `accepted`: Google consent is granted, Clarity ConsentV2 is granted, and analytics loaders may start.
- `necessary`: Google and Clarity analytics consent remain denied and no analytics loaders start.
- reset: stored consent is removed, Google and Clarity are returned to denied, Clarity first-party cookies are cleared, and the banner is shown again.

The six supported locales are `en`, `tr`, `es`, `id`, `pt`, and `it`.

## Events

Successful JSON form submissions emit one consent-aware event:

- event: `sismosmart_form_success`
- `form_type`: `contact`, `waitlist`, or `pilot_program`
- `locale`: active document locale
- `page_path`: current path

No form-success event is emitted when analytics consent is absent or denied. The server-side form delivery result remains the source of truth; form success is only emitted after a successful HTTP response.

### Pilot journey events

Two consented, best-effort events supplement (not replace) successful form
delivery. They use the existing analytics transport and add no storage,
cookies, vendors, or form payload collection:

| Event | Parameters |
| --- | --- |
| `sismosmart_journey_cta` | `stage`, `locale` |
| `sismosmart_pilot_start` | `stage=pilot_form`, `locale` |

CTA stages are `guide_to_product`, `guide_hub_to_product`,
`guide_hub_to_pilot`, `product_hero_to_pilot`, `product_end_to_pilot`,
and `pilot_to_application`. Only explicitly marked main-content links
count a trusted primary activation (including keyboard Enter). They do
not delay navigation. A click is not proof that the destination loaded.
The pilot start counts the first trusted input/change of an explicitly
marked application field per document, not focus, a visit,
a programmatic event, or a successful submission. An edit while consent
is absent or denied does not consume the one-start allowance. Reset
suppresses subsequent events until accepted again; an already queued
start is not repeated within that document. A new document may count a
new start. No field values, labels, destination URLs, query strings, or
identifiers are added to these event parameters. Existing vendor
automatically collected context is unchanged.

Use these event counts to explore the consented instrumented journey;
they are not unique-person conversion rates, an exhaustive click
inventory, or a count of real applications. Navigation can interrupt
best-effort delivery, and JavaScript-disabled visits are not measured.
GA4 custom dimensions/report configuration and ingestion verification
are separate administrative tasks; this source change does not create
them. Cloudflare's independently injected analytics beacon is outside
this application's event/consent contract.

The pinned local browser quality gate checks all six product/pilot
journeys and English/Turkish guide details and hubs, including absent,
necessary-only and reset consent, exact event parameters, untrusted
events, deduplication, actual navigation, no-JavaScript navigation, and
failed/successful page-local synthetic form responses. External
analytics requests are blocked; no real telemetry or forms are sent.


## Automated checks

Run:

```bash
npm run ops:status
npm run ops:analytics-admin-audit -- --output-dir .artifacts/analytics
npm run ops:ga -- status
npm run ops:gtm -- status
npm run ops:search-console -- status
npm run ops:clarity -- status
npm run ops:analytics-audit -- --base-url https://sismosmart.com --output .artifacts/analytics-observability.json
```

The `Analytics Observability` GitHub workflow runs **manually only** from `production-deploy` (main-only, no required GitHub environment reviewer). It uses the pinned official Doppler Fetch Secrets action with the `main` Service Token. Automatic triggers were removed because the single config includes privileged deployment credentials. The action masks and injects config values per job; the scope check fails closed if the expected config was not fetched, then the operational commands run using those values. It:

1. validates GA4, GTM, Search Console, and Clarity resource access;
2. checks all six locales with a real Chrome browser;
3. confirms no analytics requests before consent or under necessary-only consent;
4. confirms one GTM loader element, one GA config command, one logical GA page view, bounded network fanout, and one Clarity loader after acceptance;
5. verifies the consent command ordering, reset behavior, and form-success event;
6. uploads a redacted JSON artifact.

Browser reports contain request classes and event names only. They do not store client IDs, cookie values, OAuth tokens, or complete request URLs.

### Administrative credential degradation

The browser consent and network audit is the production hard gate. Google Admin API access is a separate control-plane check:

- an expired, revoked, or missing Google credential is recorded as `auth-degraded`; the administrative audit still fails the overall job, but the independent browser audit runs when the Doppler `main` scope check succeeded, so its evidence is also uploaded;
- successful authentication followed by a GA4, GTM, or Search Console resource mismatch remains a hard failure;
- the workflow uploads `admin-audit.json` even when a later step fails;
- credential rotation is tracked in issue #81 and must never place refresh-token values in logs or artifacts.

This distinction prevents a stale operator credential from hiding real production consent regressions while preserving visibility of the credential defect.

## Controlled GA4 verification

The browser audit sends `sismosmart_analytics_audit` with `form_type=observability_audit`. Confirm the request in the audit artifact and, when needed, verify it in GA4 DebugView or Realtime. Realtime ingestion can lag; absence from the API immediately after a network-level success is not treated as proof of delivery failure.

## GTM preview and Clarity verification

For a manual release review:

1. Open GTM Preview for `https://sismosmart.com/en`.
2. Verify no GA4 or Clarity tags fire before consent.
3. Select **Accept** and verify the GA4 configuration and Clarity tags fire once.
4. Trigger a controlled form success and verify one `sismosmart_form_success` data-layer event.
5. Open Clarity and confirm a consented session is received.
6. Reset consent and verify subsequent analytics collection is denied.

## Missing configuration versus no traffic

`ops:status` distinguishes:

- identifier configured versus missing;
- committed config versus environment override;
- OAuth/service-account readiness;
- Clarity export-token readiness;
- analytics activation enabled versus default-disabled.

A configured resource with an empty Realtime report means no recent traffic or delayed ingestion; it does not mean the resource is missing.

## Search Console performance reporting

The `performance` command provides a safe, read-only Search Console performance report through explicit Doppler project `sismosmart-web`, config `main`:

```bash
npm run ops:search-console -- performance [startDate] [endDate] [--compare]
```

The command:

- runs through explicit Doppler project `sismosmart-web`, config `main`;
- is read-only and uses only Search Analytics query calls (`webmasters.searchanalytics.query`);
- prints aggregate safe output only (totals, non-brand metrics, top queries/pages/countries);
- does not persist private reports to disk;
- defaults to a complete 28-day window ending three days ago because Search Console data is commonly available after two to three days;
- can compare against the immediately preceding equal-length period with `--compare`.

The performance command never calls `sites.add`, `sitemaps.submit`, Site Verification mutation, URL Inspection, Indexing API, or any write method. It uses only the read-only `https://www.googleapis.com/auth/webmasters.readonly` OAuth scope.

## Rollback

If analytics or consent behavior regresses:

1. Set `NEXT_PUBLIC_ANALYTICS_ENABLED=false` for the affected build and redeploy. This removes the consent component and all application-controlled analytics loaders.
2. Disable the affected tag in GTM if the defect is container-side.
3. Roll back the production release through the transactional deploy workflow if the defect is application-side.
4. Restore the previous `config/analytics.json` or reviewed `main` key ownership through the appropriate rollback path; do not copy individual credentials back into GitHub.
5. Re-run `Analytics Observability` before re-enabling analytics.


### Generative AI performance (Search Console API, December 2026)

Google introduced the read-only Search Analytics reporting scope `generativeAi` on 2026-12-09. This is a **request-body scope** and does not require changing OAuth permissions or enabling a new billable service. To inspect Google Search generative AI features (AI Overviews and AI Mode), run the existing authorized Doppler-bounded CLI manually:

```bash
npm run ops:search-console -- performance-ai [startDate] [endDate] [--compare] [--type=web|webMultimodal|discover]
```

- Defaults to the same finalized 28-day period as `performance`; `--compare` reports the preceding equal-length period. Supported types: `web` (default), `webMultimodal`, `discover`. History starts 2026-05-18.
- Queries are **read-only** (`webmasters.readonly`), with `scope: generativeAi` and `type` (not deprecated `searchType`). Data is aggregated by property, page, country and, for Web/Web multimodal only, device. Google disallows device grouping in Discover. Query strings and average position **are not provided** by Google's generative AI endpoint.
- A successful API response with no rows is shown as `hasReportedRows: false`, `totals: null`, and null deltas rather than inventing a measured zero. Lack of rows is not a claim that any other assistant did not mention the site. On authentication/API failure, the command fails; it must not convert failures into empty data.
- These metrics are about **Google Search's generative AI features only**. They do **not** measure external ChatGPT, Claude, Gemini app recommendations or rankings, and do not guarantee search inclusion. `llms.txt` is not a special Google ranking signal.
- Do not add recurring triggers to the existing privileged `Analytics Observability` workflow or move Doppler bootstrap secrets to a scheduled job. The existing user-side, read-only weekly SEO monitoring may use this command when an authorized, compatible runtime is available; no automatic production or credential changes are authorized by this CLI.

Official source: https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms and https://developers.google.com/webmaster-tools/v1/searchanalytics/query.
