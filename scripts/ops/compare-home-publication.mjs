// Offline comparison only. Never fetch CMS documents, read credentials, or
// print operator-supplied content. A difference requires human semantic review.
import { getCopy, locales } from "../../src/lib/site.ts";

const maxInputBytes = 131_072;
const selectedFields = {
  "hero.deviceTitle": [copy => copy.hero.deviceTitle, 240],
  "hero.deviceDescription": [copy => copy.hero.deviceDescription, 2_000],
  "demo.title": [copy => copy.demo.title, 240],
  "demo.description": [copy => copy.demo.description, 2_000],
  "demo.bullets.1": [copy => copy.demo.bullets[1], 2_000],
  "demo.bullets.2": [copy => copy.demo.bullets[2], 2_000],
};

function invalid() {
  throw new Error("HOME_PUBLICATION_INPUT_INVALID");
}

function hasExactKeys(value, keys) {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}

async function readProjection() {
  if (process.argv.length !== 2) invalid();
  const chunks = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > maxInputBytes) invalid();
    chunks.push(chunk);
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)));
}

function comparePublication(projection) {
  if (!hasExactKeys(projection, locales)) invalid();
  const summary = { exactMatches: 0, reviewRequired: 0, absentPublications: 0 };
  const report = { summary, locales: {} };
  for (const locale of locales) {
    const record = projection[locale];
    // Null means absence was positively verified by the operator, never that
    // a request failed or a locale was omitted.
    if (record === null) {
      summary.absentPublications++;
      report.locales[locale] = { status: "absent-publication" };
      continue;
    }
    if (!hasExactKeys(record, ["publishedVersion", "fields"]) ||
        !Number.isSafeInteger(record.publishedVersion) || record.publishedVersion < 1 ||
        !hasExactKeys(record.fields, Object.keys(selectedFields))) invalid();
    const source = getCopy(locale);
    const fields = {};
    for (const [field, [getExpected, maxLength]] of Object.entries(selectedFields)) {
      const value = record.fields[field];
      if (typeof value !== "string" || !value.trim() || value.length > maxLength) invalid();
      const matches = value === getExpected(source);
      fields[field] = matches ? "exact-match" : "review-required";
      summary[matches ? "exactMatches" : "reviewRequired"]++;
    }
    report.locales[locale] = { publishedVersion: record.publishedVersion, fields };
  }
  return report;
}

try {
  const report = comparePublication(await readProjection());
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  process.exitCode = report.summary.reviewRequired ? 2 : 0;
} catch {
  // Do not expose submitted values or parser/validation exception details.
  process.stderr.write("HOME_PUBLICATION_INPUT_INVALID\n");
  process.exitCode = 1;
}
