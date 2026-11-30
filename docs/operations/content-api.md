# Content API: database and release prerequisites

The SismoSmart website currently has six locale-specific TypeScript content sources. Issue #29 tracks progressive, opt-in API-managed edits with no rebuild needed for subsequent publications. **Authoring API code is merged but disabled in production. The live database contains two empty CMS tables; production SQL grants are not yet verified, and CMS writing/publishing is not enabled.**

## Confirmed hosting facts (updated 2026-10-28)

- cPanel/CloudLinux Passenger serves the standalone Next.js production app (Node.js 22.23.4 on the hosting panel).
- The existing `sismosma_web` MariaDB/MySQL database has **two empty CMS tables**, `cms_content` and `cms_revision`, confirmed in signed-in phpMyAdmin on 2026-10-28. The hosting plan permits exactly **one database**, currently allocated to it. Do not rely on the cPanel summary disk-usage indicator to infer table or row counts.
- A dedicated CMS database user has been visible in cPanel, but its effective database privileges are **not yet independently verified**. Inspect the grants and verify the intended account before activating CMS; do not silently reuse admin credentials.
- cPanel's Backup screen reports **no automatically generated account backup**. One owner-downloaded production database SQL export has been verified, restored into an independent disposable MariaDB database and retained in two private device locations (the VPS copy is encrypted). The account's Cron Jobs screen previously reported **no cron jobs**. **Recurring fresh backup generation and multi-generation retention remain unverified** and are required before accepting production content writes.
- No existing content database driver is in the current live application. `mysql2/promise` is included here for future protected runtime reads/writes; no connection is attempted while `CMS_DB_ENABLED` is absent/false.

**2026-10-28 schema update:** The owner confirmed the production database
was empty, and the two additive `cms_content` and `cms_revision` tables
have since been created through the authenticated cPanel SQL interface.
Both tables were verified empty and the public 8-route health probe passed.
**A real owner-downloaded production SQL export and its independent isolated
restoration were verified on 2026-10-28.** An additional encrypted off-host
copy was verified on a separate owner-controlled VPS. This proves one snapshot
can be recovered, **not** scheduled backup generation or retention across
multiple snapshots, so the remaining guarded release requirements apply
before enabling CMS writes. The canonical Doppler target is `main`; the
separate older configs must remain until their consumers are migrated.

## Schema and safe activation sequence

1. Before any additional schema change, independently inspect the active database tables/rows and verify a fresh recoverable backup. The two existing CMS tables are currently empty. Do not assume a zero-byte display means there are zero tables.
2. Verify that a dedicated CMS SQL user has only the rights needed on the existing CMS tables. Runtime queries use **SELECT**, **INSERT**, and **UPDATE** (including `SELECT ... FOR UPDATE` and `INSERT ... ON DUPLICATE KEY UPDATE`); they do not require runtime **DROP**, **ALTER**, **DELETE**, **CREATE**, or **GRANT**. Do not apply permissions without reviewing the actual host/user grants, and never use a panel/root account or expose the SQL port publicly. Use cPanel's local `localhost:3306` endpoint.
3. The **additive** [`001_content_api.sql`](../../migrations/001_content_api.sql) migration has already created `cms_content` and `cms_revision`. Before any reapplication, independently confirm the current schema and the verified backup; do not assume additional DDL is required.
4. Store `CMS_DB_ENABLED=true`, `CMS_DB_HOST`, `CMS_DB_USER`, `CMS_DB_PASSWORD`, `CMS_DB_NAME`, and (optional) `CMS_DB_PORT` in Doppler's production runtime scope **only after the DB user and data access are verified**. Never pass write-capable database credentials into scheduled health checks or source control.
5. Publish only validated, approved records. First prove `en/home.hero` draft, publish, SEO consistency and rollback under a separate protected migration/release; then expand to other pages/locales.
6. Keep source-controlled TypeScript copy as a failure fallback. Publication must invalidate the corresponding Next.js rendering and metadata caches and must not require a new GitHub deployment.

**Runtime configuration preflight:** Both the protected runtime environment writer and the standalone deployment-package generator reject an enabled CMS unless all local SQL connection fields are present and the opt-in flags are valid. CMS writes additionally require a 32–256-character base64url admin token. With flags unset or false, existing production deployment remains unchanged. Passing this preflight is **not** backup/restore, grant, or publication acceptance; do not enable the CMS until the independent live release gates above succeed.

## Operational boundaries

Only documented keys in `src/lib/content-api/contracts.ts` are editable. No raw HTML is accepted; the runtime must not return drafts to public visitors. Limit admin writes to authenticated, audited operations. Version/optimistic-lock checks, read-only public fallback, and rollback testing are required before enabling writes.

This repository is public. Never commit database passwords, SQL exports containing site/customer data, CMS bearer tokens, or cPanel browser session URLs. Existing deploy `runtime-env.mjs` uses an explicit allowlist and will require a reviewed update before any production CMS activation.

## Protected authoring API — staged, disabled by default

This code path only becomes operational after the migration, backup/restore test,
scoped database grants, production runtime secret allowlist and exact-release
acceptance are completed. A merged feature PR alone does **not** activate the CMS.
`CMS_DB_ENABLED` and `CMS_WRITE_ENABLED` must both be explicitly `true`, and
`CMS_ADMIN_TOKEN` must be a randomly generated **32+ character base64url** bearer
token stored in the protected server-only Doppler configuration. Never place it
in frontend JavaScript, GitHub issue text, public docs or scheduled Actions.

The first registered keys are `home.hero` and `home.meta`; locale must be one of
`en`, `tr`, `es`, `id`, `pt`, `it`. Example URLs (do not paste real secrets):

| Method and route | Action |
| --- | --- |
| `GET /api/admin/content/en/home.hero` | Authenticated private draft, published value, revision counter and last 25 revision labels |
| `PATCH /api/admin/content/en/home.hero` | Save draft without changing any visitor-facing copy |
| `POST /api/admin/content/en/home.hero/publish` | Publish the latest valid draft; update rendering and SEO cache |
| `POST /api/admin/content/en/home.hero/rollback` | Restore an earlier published revision, or `targetVersion: 0` to return to code-controlled copy |

All admin calls require `Authorization: Bearer <a-long-random-token>`; writes
must use `Content-Type: application/json` and include an integer
`expectedVersion` from the protected GET response. The PATCH body also needs
`content: { "title": "...", "description": "..." }`; the rollback body needs
`targetVersion`. A version mismatch returns 409; a missing publication/draft
returns 422. Invalid locale/key, unapproved fields, HTML markup and oversized
request bodies are rejected. Browser requests from any noncanonical Origin
are rejected even if a token is provided. CORS is not enabled.

The six localized homepage routes are deliberately dynamic so they can read
published content from the SQL database at request time after activation, with
the existing TypeScript copy as safe fallback. The homepage HTML, page metadata
and homepage JSON-LD use the same resolved, validated copy. Other pages remain
static until migrated in #29. Dynamic route cost is limited to six homepages,
with up to two read queries per request and at most two local DB connections per
Node/Passenger worker. Initial DB connection timeout is 1.5 seconds. Each
public database read has a two-second total deadline including pool acquisition
and execution. A late-acquired connection is returned unused; a timed-out
active read destroys its connection rather than returning it to the pool.
The existing bounded acquisition queue is retained. An optional CMS outage
triggers a 15-second per-worker backoff to serve the source-controlled copy;
a concurrent earlier success cannot clear a newer failure cooldown. The
authenticated read-only admin preview uses a four-second total database
deadline across connection acquisition and both content/revision queries
on one connection. A timeout returns the existing no-store
503 CMS_UNAVAILABLE response; a late-acquired connection is released unused,
and an active timed-out connection is destroyed rather than reused.
This is a client-side deadline, not proof of server-side SQL cancellation.
Admin mutations keep their existing transaction semantics.

### Reviewed editorial fallback baseline

The source copy now incorporates the 42 previously published editorial
documents across all six locales, verified against the published records on
2026-11-29. Only the reviewed text fields were reconciled; unpublished drafts,
revision history, credentials, operational controls and route targets were
not copied. The public CMS values remain the primary source when available.
Rollback to version zero restores the source copy in the deployed revision,
not an old editorial draft.

For future claim-sensitive publication changes, compare the validated
published fields with the fallback and reconcile approved public text in a
reviewed source change. Do not automatically copy private drafts or undo
editorial approvals. Confirm CMS-disabled output in each affected locale
before accepting the fallback change.
Do not enable unbounded connection pools.

**A DB failure must never disclose drafts or break public content.** Database
changes are transactionally recorded in `cms_revision`. Every successful
publish/rollback is reflected in the homepage on the next request without a
new GitHub deploy. First acceptance must verify exact HTTP responses for
GET/PATCH/publish/rollback, published/draft separation, conflict handling,
public HTML/meta/JSON-LD parity and a reset to baseline after `targetVersion: 0`.

**Production retention/restore gap:** The owner-downloaded production SQL dump
is stored privately off-host and has been restored in an isolated MariaDB.
However, cPanel still reports no scheduled server-created backups; recurring
source exports, multi-generation retention, and restore checks for future
snapshots have **not** been proven. Do not enable content writes until that
sustainable recurring backup process and the other release gates are accepted.
A GitHub release artifact does not protect the production SQL database.

## Production backup readiness (updated 2026-10-28)

The authenticated phpMyAdmin view shows `sismosma_web` with two empty CMS
tables. Current privileges for the CMS SQL user have not yet been independently
accepted. The cPanel Backup page still reports no automatically generated
account backups; the last inspected Cron Jobs page reported no scheduled jobs.
Previously verified executable utilities on the remote cPanel host:
`mariadb-dump`, `mysqldump`, `mariadb`, `mysql`, `gzip`, `sha256sum`, `flock`,
and `crontab`. No external backup service is required, but an off-host
retention target and a tested import into an isolated database are mandatory.

On 2026-10-28 the owner manually downloaded an official cPanel SQL archive
for `sismosma_web`. Its gzip integrity and checksum were checked; an actual
independent MariaDB 11.4 import in a disposable network-isolated database
restored exactly `cms_content` and `cms_revision`, with both primary keys
verified and zero rows in each table. A private MSI copy and an age-encrypted
VPS copy were independently checked against the same original checksum.
No SQL contents, decryption identity or private backup path are published in
this repository. An owner-operated, on-demand archiving script can verify newly
manually downloaded exports and send an age-encrypted copy to the private VPS;
this is **not** a scheduled source backup and it does not delete older copies.
The previous automated-export restriction was not bypassed.
These checks establish recovery of **one real production snapshot** only.
**Do not activate CMS writes or deploy a CMS-enabled release** until recurring
fresh snapshots, retention, SQL grants and the exact-release acceptance pass.

## Optional native SQL backup command (prepared; scheduled use not accepted)

A repeatable, non-destructive backup tool is now available:

```bash
CMS_BACKUP_USER='<dedicated read-only DB account>' \
CMS_BACKUP_PASSWORD='<provided securely via protected runtime environment>' \
CMS_BACKUP_DB='sismosma_web' \
CMS_BACKUP_HOST='localhost' \
CMS_BACKUP_DIR='/home/<cpanel-account>/.sismosmart-cms/backups' \
npm run ops:cms-db-backup
```

Do not paste real credentials into shell history, issues or code. Prefer running
from a protected secret-injecting environment; the placeholders above illustrate
the required names, **not** an instruction to paste passwords interactively.

The tool requires the native `mariadb-dump` binary and a separate account with
SELECT/SHOW VIEW/TRIGGER rights as needed for the CMS schema. It refuses common
administrator account names and pre-existing backup directories accessible to
other users; this name/permission preflight does **not** replace checking
the actual SQL grants before running against production. It runs a
single-transaction dump of the local database, writes a `.sql.gz` archive
atomically in a private directory outside the web root, and emits a matching
SHA-256 sidecar. Use `npm run ops:cms-db-verify -- /absolute/path/to/backup.sql.gz`
to recheck the matching checksum and the complete compressed SQL stream without
importing any data. This does not replace an independent restore test.
If dump/gzip exits unsuccessfully, incomplete output is
removed. SQL password is passed via child-process environment, not the argument
list or logs. Verification checks checksum and complete gzip decompression.

**Local storage is not sufficient for disaster recovery.** The archive must
also be transferred to an access-controlled **off-host** location, an isolated
MariaDB restore performed with an *independent* test schema, and retention
scheduled and observed. The tool does not perform restore or automatically
delete/rotate backups, to prevent any accidental production data loss. Do not
run a restore against `sismosma_web` on the live hosting account. Once off-host
retention and restore are proven, a daily cPanel cron schedule can be added
without an additional paid service; do not activate it before checking output,
server disk limits and privacy of the retention target.

### Independent restore evidence: synthetic tooling and real hosting snapshot

On 2026-10-27, the backup tool was exercised against a temporary MariaDB 11.8
container using the actual two-table CMS migration and sample rows. A portable
SQL archive was created, SHA-256 and complete gzip stream verified, and the
archive imported successfully into a **separate** empty test database. The
restored data matched one published content row and two revision records,
including its revision/version. The temporary Docker container and test
files were cleaned up. This proves the **toolchain** on a disposable schema. Separately, the
owner-downloaded real cPanel production SQL snapshot was restored into a
network-isolated MariaDB 11.4 with exactly two CMS tables, valid primary keys
and zero rows, and an encrypted second copy was verified on the owner VPS.
Neither proof establishes automated future backups or a retention schedule.

### Safe automated restore acceptance (independent database only)

The `npm run ops:cms-db-restore-test -- /absolute/path/to/backup.sql.gz`
command verifies the checksum/gzip and attempts an import **only to an empty,
pre-created disposable database** named `sismosmart_restore_*`, using a separate
non-root SQL user. The SQL user must have permissions restricted to that
**test database only**. The process has no database creation or deletion logic.

For the isolated acceptance runner, supply `CMS_RESTORE_ISOLATED=true`,
`CMS_RESTORE_HOST=127.0.0.1`, `CMS_RESTORE_PORT`, `CMS_RESTORE_DB`,
`CMS_RESTORE_USER`, and `CMS_RESTORE_PASSWORD` via an authenticated,
secret-injecting environment. `CMS_RESTORE_ISOLATED` is an explicit operator
assertion, **not evidence of isolation by itself**; isolate the database server
or container and its credentials before invoking the tool. The target name must
begin `sismosmart_restore_`, any existing tables cause refusal, and the
production name `sismosma_web` is rejected. The command does not expose SQL
content, accept administrator/root usernames, or drop/overwrite existing data.
After import, it inventories restored table objects. If both CMS tables
exist, it verifies `cms_content` and `cms_revision` row counts; if only one
exists, it refuses the incomplete schema. A pre-migration database with other
tables may restore successfully without CMS tables (CMS row counts are reported
as `not_applicable`). For a genuinely **zero-table** database, importing an
empty schema is refused by default: only after independently confirming the
source schema was empty should the isolated operator set
`CMS_RESTORE_EXPECT_EMPTY_SCHEMA=true` for this **specific acceptance run**.
The log then explicitly reports `objects=0 cmsTables=false` rather than
inventing CMS rows or pretending a pre-migration backup proves CMS operation.

Restore acceptance still requires the *real* source export, trusted provenance,
private off-host retention, matching checksum and a real independent isolated
import. This empty-schema flag is **not** permission to skip those checks, or
proof that backup bytes represent the actual production database.

The code was exercised on a temporary MariaDB 11.8 container: export from
`sismosma_web` *inside the test container only*, successful isolated restore
into `sismosmart_restore_test1` with a separate restricted user; one content
row and two revision records were confirmed. The container and files were
removed. This is evidence for the restore **mechanism**, not yet a completed
backup or recovery test of the actual production cPanel database.

For production acceptance, first export the *actual* live database using the
approved secure method, verify SHA-256 and gzip, keep a private off-host copy,
then restore that copy into a separately provisioned test database and observe
successful recurring retention. Only then consider creating CMS tables,
scoped runtime grants and enabling `CMS_DB_ENABLED`/`CMS_WRITE_ENABLED` under
the existing GitHub environment review.

## Static-subpage introduction and SEO coverage (staged)

In addition to `home.hero` / `home.meta`, the first content expansion registers a
`page.<pageKey>.intro` document for each of the **13 static subpage keys**:
`product`, `technology`, `howItWorks`, `pilotProgram`, `investors`, `faq`,
`about`, `contact`, `privacy`, `terms`, `security`, `press`, and `glossary`.
Each key supports the same six supported locales. The validated JSON document
has the exact shape:

```json
{
  "eyebrow": "A short label",
  "title": "A heading for this page",
  "description": "An accurate introduction",
  "meta": {
    "title": "Search listing title | SismoSmart",
    "description": "The search listing description"
  }
}
```

The same per-request published document is used for displayed page introductions,
search metadata/social previews and the page's JSON-LD descriptions; all
other page-specific sections are handled by their own separately registered
CMS documents where supported. Navigation link destinations and safety notices
remain source-controlled. Missing/invalid published overrides or an unavailable CMS
fall back to existing TypeScript content and do not expose drafts. Pages are
rendered on demand after this expansion to pick up published changes without
releasing code; this must be monitored for latency on the shared 2 GB hosting
plan. `CMS_DB_ENABLED` and `CMS_WRITE_ENABLED` remain off in production until
backup/permissions/owner-reviewed release gates are fully satisfied.

As with the home page, changes affecting legal, earthquake-safety or product
performance claims require evidence and manual editorial review; a valid JSON
schema is not, by itself, proof that a claim is acceptable. URL fields and
arbitrary HTML are not editable through this intro document.

### Markdown and AI-facing content consistency

Each localized homepage and static subpage also exposes a canonical Markdown
alternative (`/<locale>.md` or `/<locale>/<page>.md`). Once the CMS is activated,
the localized Markdown handler reads the **same published content override** as
the corresponding HTML page, including SEO/frontmatter title and description,
visible page introduction and homepage hero text. With CMS disabled, Markdown
uses the original TypeScript content without opening SQL connections. To avoid
stale machine-readable content following an authorized CMS publication,
localized Markdown responses are rendered dynamically and use
`Cache-Control: public, max-age=0, must-revalidate`. The separate Markdown
navigation index retains stable source-controlled labels and links; it does
not expose unpublished drafts or claim to be an always-live CMS listing.

Before activation, test a real approved publication in both HTML and the
matching Markdown alternative, including canonical headers, SEO metadata and
JSON-LD. The route still requires the usual backup/grant/production release
acceptance; passing a static no-database Markdown test alone is insufficient.

## Editorial section and guide body documents (staged)

The second expansion adds `page.<pageKey>.sections` to nine plain-text
card/FAQ/policy pages: `faq`, `privacy`, `terms`, `security`, `glossary`,
`technology`, `pilotProgram`, `investors`, and `press`. The document is
`{"sections":[{"title":"...","description":"..."}]}`; section content is
rendered consistently in page HTML, FAQ JSON-LD and Markdown alternatives.
Each of the nine keys is available in all six site languages (54 separate
localized documents). Dynamic display uses the existing TypeScript fallback
and never reads an unpublished draft. Product specifications, charts, contact
forms, buttons and links are intentionally unaffected.

Six guide translation keys each have a `guide.<translationKey>.body` document
for English (`en`) and Turkish (`tr`): 12 guide-body records. The editable
schema contains `title`, `description`, `eyebrow`, `h1`, `summary`,
`keyTakeaways`, `sections` (heading/paragraphs/optional bullets),
`limitations` and `sismosmartFit`. Canonical slug, locale, source references,
related guides, publication timestamps, safety notice and CTA target remain
controlled by the repository. The same validated published guide body feeds
HTML, metadata, article JSON-LD, and the Markdown guide alternative. The
latter uses on-demand rendering and `Cache-Control: public, max-age=0,
must-revalidate`; public site visitors will never see private revisions.

Authoring requests for guide documents are bounded to 64 KiB and editorial
section documents to 128 KiB; small intro/hero documents retain the 8 KiB
limit. The draft/publish/rollback API remains feature-gated. The rollback
payload correctly permits `targetVersion: 0` to remove the published override
and restore the original TypeScript content.

**Review before accepting edited guide claims or legal/security copy:** strict
JSON shape, length and markup checks cannot verify scientific or legal facts.
Authorizing users must apply the technical claims register and editorial
review. Reference lists and source links cannot be silently changed through
this API. Guide hub, shared footer/navigation text, detailed product sections,
home sections and about/contact body copy have separately registered CMS
keys; route destinations, citations and safety notices remain in source. Existing source-controlled guide
`updatedAt` dates are not automatically advanced by this first CMS integration;
publication-time metadata handling needs explicit acceptance before live edits.

All these changes are dormant until real production cPanel SQL backup,
off-host retention, isolated restore, scoped grants and a protected production
release have been verified. No database administration or provider support
requests should be launched implicitly as part of this code change.

### Product, how-it-works and about page details

A further three registered keys cover the remaining explanatory sections of
`product`, `howItWorks` and `about` in all six locales (18 additional records):

- `page.product.details`: device/meter description, image alt text, specifications,
  use cases, comparison headings and rows, and CTA display label. The actual
  CTA destination stays in source control.
- `page.howItWorks.details`: process steps, signal explanations, and connectivity
  cards.
- `page.about.details`: story, editorial principles, timeline and public team
  descriptions.

Only plain text and bounded, strictly typed lists are accepted. Embedded HTML,
custom URLs, unexpected fields and external actions are rejected. The current
source copy remains the safe fallback and all HTML/Markdown/SEO/structured
content flows through the existing resolved page copy. These fields must be
editorially reviewed before publishing device or structural safety claims.
The long documents use the already-bounded 128 KiB admin request ceiling.

Other CMS keys now cover homepage blocks, shared header/footer display text,
contact form labels and guide hub presentation. Their link destinations,
submission logic and safety notices remain source-controlled. Live SQL backup
and release acceptance are still required to enable production editing.

### Home sections, contact form labels and guide hub listings

The final public-copy expansion in this batch adds:

- `home.sections` across all six locales: secondary hero labels/specification
  captions, trust indicators, process steps, feature cards, signal demonstration
  copy, evidence cards, homepage FAQ, and newsletter form labels/messages.
  The existing `home.hero`/`home.meta` keys still control the homepage heading
  and metadata, while CTA destination hrefs stay in source control.
- `page.contact.copy` across six locales: visible channel labels/descriptions
  and the validated contact form labels and status messages. Channel URL/mailto
  hrefs and API submission logic are **not** editable. A mismatched channel
  count is rejected at merge time in favor of known-good source content.
- `guides.hub` for English and Turkish, including directory headings and intro.
  Its HTML, SEO, JSON-LD, and Markdown frontmatter use one published record.
  Hub cards also read each already validated published guide heading/description
  rather than showing outdated source-controlled cards after guide publication;
  their link targets remain canonical. The hub Markdown alternative is
  dynamically rendered with no persistent hour-long stale cache.

Long homepage/contact documents retain a strict 128 KiB admin request ceiling.
Guide hub copy remains under the small-document 8 KiB limit. `CMS_DB_ENABLED`
and `CMS_WRITE_ENABLED` remain disabled until verified real live backup,
off-host retention, independent restore, scoped database grants and reviewed
production release. A merged PR alone does not activate a live content editor.
Shared navigation and footer display text are covered by the separately
registered `site.chrome` document below, but link destinations, operational
controls, consent behavior and safety notices remain source-controlled.

### Shared navigation and footer text (staged)

`site.chrome` is a locale-scoped protected authoring document for the six languages.
It contains `navigation.eyebrow`, `navigation.primaryCta`, and
`navigation.labels` for the 13 existing static page destinations, with optional
`guides` for English/Turkish, plus `footer.note`, `footer.explore`, and
`footer.legal`. All document values are bounded plain text; there is no API
control of link URLs, email/social destinations, locale-switch targets, brand
identity, safety/product-stage warnings or functional accessibility controls.

The existing authenticated draft/publish/rollback API supports this key.
Publishing revalidates the locale layout. The server checks published layout
copy only while CMS is enabled and uses a bounded five-second per-worker cache
(maximum six locales) to avoid a query per page view. A server refresh may see
previous copy until this small TTL expires; Next.js client navigation can reuse
already rendered layouts, so refresh an open tab to see a new publication.
If CMS is unavailable or disabled, original source-controlled copy is used.
A rollback to version zero resets the locale to source copy. Editorial approval
is still required for footer legal wording, and real production throughput and
publication freshness must be accepted before enabling CMS content writes.
