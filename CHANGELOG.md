# Changelog

## Unreleased

- Describe three design targets in all six locales (homepage, product, how it works, technology and FAQ): an on-device siren that sounds within 1 second of the threshold without internet, Ethernet alongside Wi-Fi, and at least 120 days of continuous recording on the device. All three remain targets until bench and pilot tests confirm them.

- State the power-loss design target as 24 hours on battery in all six locales (homepage, technology and FAQ), replacing the earlier 30-60 second supercapacitor wording. The figure remains a target until bench and pilot tests confirm it.

- Fix dark-theme contrast on the product page step numbers and on filled accent buttons (cookie consent, guide call to action, not-found), and audit the key pages in the dark colour scheme.

- Publish `/.well-known/security.txt` pointing at the security policy, and refresh the machine-readable content dates.

- Pin CI and release builds to Node.js 22.24.0, the 2026-12-07 Node.js 22 LTS security release (previously 22.23.5). The independently provisioned hosting runtime is unchanged.

- Upgrade Next.js and `eslint-config-next` to 16.5.3 for the December 2026 Next.js security release (fixed in 16.5.2 and later), and raise the reviewed Next.js security floor to 16.5.2.

- Document the protected, version-checked CMS editorial workflow and distinguish published database overrides from source-controlled fallback and visitor-facing acceptance.

- Align multilingual public product, pilot, investor, FAQ, security, about, and press copy with the technical claims register; remove stale 2026 delivery promises and undated commercial assumptions.
- Add global `/llms.txt` discovery and permissive snippet/image-preview metadata for agent and search discovery.
- Refresh machine-readable content dates and strengthen regression coverage for stale or unsupported public claims.
- Rework repository documentation around the public product/content architecture and align deployment-governance wording with the current shared production-environment model.
- Edit public copy in all six locales for natural wording: plain hero title and specs, one uncertainty statement per section instead of per label, restored claims-register modality in ES/ID/PT/IT, rewritten Turkish guides, and fixed typos and inconsistent terms.
- Add glossary entries for every term the guides link to (EN and TR), derive the footer copyright year at build time, and align `docs/ops-automation.md` with the production-only Doppler entry points.
- Move the Google OAuth refresh token from a local `.env` file to Doppler through the CLI; legacy configuration names remain subject to consumer verification.
- Print the full Google OAuth authorization URL from `ops:google-auth` so the operator can open it; it was redacted and unusable.
- Request only the intended Google scopes from `ops:google-auth`; incremental authorization had merged every scope the OAuth client was ever granted (Gmail, Drive, cloud-platform and others) into the stored refresh token.

## v0.1.2 - 2026-05-17

- Pass contact and newsletter endpoint secrets into the production post-deploy verification step so endpoint reachability is checked by CI/CD instead of being skipped as local-only configuration.

## v0.1.1 - 2026-05-17

- Prerender localized pages as static HTML by removing request-header locale injection from the root layout and proxy.
- Replace small React client islands for mobile navigation, cookie consent, and JSON form submission with server-rendered HTML plus minimal vanilla browser scripts.
- Defer below-the-fold home sections with `content-visibility: auto` to reduce first viewport layout cost.
- Update the analysis and agent run logs with final CI/CD, release, and NotebookLM sync evidence.

## v0.1.0 - 2026-05-17

- Add CI, security, release, Lighthouse, and production deployment workflows.
- Add cPanel post-deploy verification and rollback automation.
- Add repository contract tests for deployment and automation invariants.
- Enforce `https://www.sismosmart.com` as the canonical site URL in app metadata and deploy-managed redirects.
- Improve light-green badge contrast for Lighthouse accessibility.
- Retry transient SSH/SFTP handshake drops during cPanel deployment without retrying commands after they start.
- Update GitHub Actions workflow action versions to Node.js 24-compatible major releases.
- Guard optional AI issue summaries behind `ISSUE_AI_SUMMARY_ENABLED` so unavailable GitHub Models access cannot fail repository checks.
- Warm production pages before post-deploy and Lighthouse checks to remove cPanel Passenger cold-start noise from quality audits.
