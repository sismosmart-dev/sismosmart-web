# Residential research survey — first release

## Scope

The study is disabled by default and excluded from marketing navigation, search
indexing, Markdown mirrors and analytics/replay components. The six locale
routes use a single versioned questionnaire (home-tr-v0.2). Locale describes
the language, not nationality. **Only adult residential users in Türkiye**
are eligible for this version, regardless of language. Price bands are TRY;
other market/currency cohorts and institutional Building interviews are future
separate studies. The estimate of 5–7 minutes must be checked in a pretest.

Participants must confirm eligibility, voluntary participation and first
participation. The concept description appears after the problem questions.
No names, contact details, exact addresses, health information or building
locations are requested. Free text can nevertheless contain personal data;
review and minimize it before sharing any report. Infrastructure access logs
and edge scripts must be evaluated separately before launch; an isolated
page layout is not a claim of complete anonymity. The research routes send
`Cache-Control: no-transform` so that the CDN does not inject its analytics
script; confirm on the deployed page that none is present.

## Release/collection gate

1. Confirm the actual controller, purpose, legal basis, notice and contact
   information, processor/recipient and transfer arrangements, retention,
   deletion and applicable ethics/institutional permissions. Confirm that
   the program accepts the chosen research method. Approve each translation
   of the participant notice and questionnaire. Archive the exact approved
   notice and its version in a restricted location; never reuse a version
   after changing the text. The application cannot determine legal adequacy.
2. Verify current hosting capacity, schema and privileges, then verify the
   applicable recovery path before any schema changes. Apply
   [002_research_responses.sql](../../migrations/002_research_responses.sql)
   separately to the approved research database. No migration is executed
   during application startup or deploy. Use a separate schema on the
   existing MySQL/MariaDB service. The runtime rejects the configured CMS
   schema, CMS credentials, shared reader/writer passwords and admin/root
   account names; actual account grants must still be verified. The writer needs INSERT on the
   research table and SELECT of submission_id/payload_hash for replay
   comparison. The reader requires only SELECT on the research table.
   Deletion, retention and recovery belong to separately authorized
   administrative operations, not the web application.
3. Configure the optional RESEARCH_* keys in the existing protected Doppler
   main runtime boundary; no values in Git, browser scripts, CI logs or
   public URLs. Set RESEARCH_ENABLED=false initially. The notice is a
   base64url encoding of UTF-8 JSON with version, closeAt (UTC ISO timestamp
   ending in Z), and text (en/tr/es/id/pt/it plain-text strings). Each text
   must be 100–8000 characters. Set a finite approved collection window.
   Use separate writer/reader accounts, separate passwords and a unique
   random 32–256-character base64url RESEARCH_ADMIN_TOKEN, not the CMS
   token. The database host is local only.
4. Follow normal PR checks and exact-revision manual deployment.
   Verify closed routes, private caching, no analytics/replay or other
   unexpected third-party scripts, secure headers, database isolation,
   and authorized read/export. Exercise actual insert/replay/retention
   behavior with a disposable test database and synthetic data before any
   public data collection. A code build or mock-based test is not proof
   of production readiness. No public synthetic responses are needed.
5. Obtain specific authorization for activation and distribution.
   Enable RESEARCH_ENABLED only when all prerequisites are satisfied;
   the page and public POST both close when disabled, expired or
   incompletely configured. Closing the study preserves authorized
   read access for reporting. Do not send the links before activation.
   Confirm that disabling does not require deleting data.

## Sharing and measurement

The paths are /tr/research, /en/research, /es/research, /id/research,
/pt/research and /it/research. Optional query parameter channel accepts
direct, whatsapp, linkedin, instagram, community, or other. Unrecognized
values are normalized to direct. No arbitrary tracking IDs or referrer
strings are saved. Changing language reloads the study; in-progress
answers are kept only in page memory and are not saved across reloads.
Do not merge research records into the waitlist or marketing system.

A completed, validated submission is one record, not independent proof
of a unique person or a verified customer. A random submission ID and
unique database index make identical retries idempotent; a new ID may
still represent the same participant. The current best-effort rate
limit is per worker, not a global fraud control. Review repeat or
ineligible records under the agreed research protocol, record exclusions
and reasons outside the public repository, distinguish pretest from
final cohort (separate notice/version or separate offline pretest), and
report sampling limitations. Count at least 50 eligible, reviewed
participants for the primary research target; 65 is an operational
target, not a formal requirement.

## Results access

The server-only reader endpoint GET /api/admin/research requires the
separate research bearer token in the Authorization header. Do not
paste it into browser URLs, browser storage, issue text or terminal
arguments/history. Use an approved secret-injected server-side client
with TLS and no logging of responses. Default format=summary returns
counts grouped by questionnaire and notice version, country, language
and channel. These are **stored submission counts**, not independently
reviewed valid customers.

format=csv returns a private UTF-8 CSV page of up to 500 rows, sorted by
row_id. Use the X-Next-Cursor header as the next after parameter until
empty. The export intentionally excludes submission IDs and payload
hashes. Potential spreadsheet formula strings are escaped. Review all
free text and remove inadvertent identifiers before providing aggregated
results to other people or AI tools. The export is not a public dashboard,
and authorized access is not a reason to share raw responses.

## Validation and stop rule

Validate six language routes, accessibility, multi-select preservation,
screening, changed notice, closure, storage failure, retry conflict,
authorization, page bounds, CSV formula injection and actual SQL behavior.
Do not enable production collection until these gates pass. No paid
service, new framework, full admin UI or non-Türkiye price study is
required for this first release.
