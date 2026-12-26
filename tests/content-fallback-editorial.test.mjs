import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { getCopy } from "../src/lib/site.ts";
import { getPages } from "../src/lib/pages.ts";

// Reviewed publication baseline: avoid reviving premature setup, location or investor claims during CMS outages.
const reviewed = {
  "en": {
    "setup": "How setup and recording are planned",
    "location": "We do not currently collect device-location data through this website. Any future pilot location data, its precision and sharing rules will be explained before collection.",
    "investor": "Building-motion data is often missing after an earthquake."
  },
  "tr": {
    "setup": "Kurulum ve olay kaydı nasıl planlanıyor?",
    "location": "Şu anda web sitesi üzerinden cihaz konumu toplamıyoruz. Gelecekteki pilotlarda konum bilgisinin gerekli olup olmadığı, hassasiyeti ve paylaşım koşulları veri toplamadan önce açıkça belirtilecek.",
    "investor": "Depremden sonra binanın hareketine ilişkin veri çoğu zaman eksik."
  },
  "es": {
    "setup": "Cómo prevemos la instalación y el registro",
    "location": "Actualmente este sitio web no recoge la ubicación de dispositivos. Si un futuro piloto necesita datos de ubicación, explicaremos su precisión y las condiciones de uso antes de recogerlos.",
    "investor": "Después de un terremoto suele faltar información sobre el movimiento de los edificios."
  },
  "id": {
    "setup": "Rencana pemasangan dan perekaman",
    "location": "Saat ini situs web ini tidak mengumpulkan data lokasi perangkat. Jika pilot mendatang memerlukan informasi lokasi, ketelitian dan aturan pembagiannya akan dijelaskan sebelum pengumpulan.",
    "investor": "Data gerakan bangunan sering tidak tersedia setelah gempa."
  },
  "pt": {
    "setup": "Como planejamos a instalação e o registro",
    "location": "Atualmente este site não coleta a localização de dispositivos. Se um futuro piloto precisar desses dados, explicaremos a precisão e as regras de uso e compartilhamento antes da coleta.",
    "investor": "Depois de um terremoto, muitas vezes faltam dados sobre o movimento dos prédios."
  },
  "it": {
    "setup": "Come prevediamo installazione e registrazione",
    "location": "Attualmente questo sito non raccoglie dati sulla posizione dei dispositivi. Se un futuro pilota ne avrà bisogno, precisione e regole di utilizzo e condivisione saranno spiegate prima della raccolta.",
    "investor": "Dopo un terremoto spesso mancano dati sul movimento degli edifici."
  }
};

for (const [locale, copy] of Object.entries(reviewed)) {
  test("source fallback retains reviewed product-stage and privacy copy: " + locale, () => {
    assert.equal(getCopy(locale).howItWorks.title, copy.setup);
    assert.equal(getPages(locale).faq.sections[3].description, copy.location);
    assert.equal(getPages(locale).investors.title, copy.investor);
  });
}

test("power-loss copy states the 24-hour battery target in every locale", () => {
  for (const locale of Object.keys(reviewed)) {
    const copy = getCopy(locale);
    const pages = getPages(locale);
    const powerStat = copy.hero.stats[3].value;
    const statements = [
      powerStat,
      ...[...copy.faq.items, ...pages.technology.sections, ...pages.faq.sections]
        .map(item => item.description)
        .filter(description => /bater|batar|batter/i.test(description)),
    ];
    assert.equal(statements.length, 4, locale);
    for (const statement of statements) assert.match(statement, /24/, locale);
    assert.doesNotMatch(JSON.stringify([copy, pages]), /s[uü]per[ck]a[pc]|supercond/i, locale);
  }
});

test("siren, connectivity and recording copy stays a qualified design target in every locale", () => {
  const target = /hedef|tasarl|target|menarget|design|objetivo|diseñ|rancang|meta|projet|obiettivo|puntiamo|progett/i;
  for (const locale of Object.keys(reviewed)) {
    const copy = getCopy(locale);
    const pages = getPages(locale);
    const siren = pages.technology.sections.find(item => /^siren/i.test(item.title));
    assert.ok(siren, locale);
    assert.match(siren.description, /\b1\b/, locale);
    assert.match(siren.description, /85 dB\(A\)/, locale);
    assert.match(siren.description, target, locale);
    for (const answer of [copy.faq.items[0], pages.faq.sections[0]]) assert.match(answer.description, /siren/i, locale);
    const recording = pages.technology.sections.find(item => item.description.includes("32 GB"));
    assert.match(recording.description, /120/, locale);
    assert.match(recording.description, target, locale);
    const everyText = [];
    JSON.stringify([copy, pages], (_key, value) => {
      if (typeof value === "string") everyText.push(value);
      return value;
    });
    const wifi = everyText.filter(text => text.includes("Wi-Fi"));
    assert.ok(wifi.length >= 5, locale);
    for (const text of wifi) assert.match(text, /Ethernet/, locale);
  }
});

const publicationScript = "scripts/ops/compare-home-publication.mjs";
const projectedFields = source => ({
  "hero.deviceTitle": source.hero.deviceTitle,
  "hero.deviceDescription": source.hero.deviceDescription,
  "demo.title": source.demo.title,
  "demo.description": source.demo.description,
  "demo.bullets.1": source.demo.bullets[1],
  "demo.bullets.2": source.demo.bullets[2],
});
const publicationFixture = () => Object.fromEntries(Object.keys(reviewed).map(locale => [
  locale, { publishedVersion: 4, fields: projectedFields(getCopy(locale)) },
]));
function comparePublication(input, args = []) {
  const result = spawnSync(process.execPath, ["--import", "./tests/alias-loader.mjs", publicationScript, ...args], {
    input: typeof input === "string" ? input : JSON.stringify(input),
    encoding: "utf8", timeout: 10_000,
  });
  assert.ifError(result.error);
  return result;
}

test("offline home publication comparison reports exact matches and explicit absence without raw text", () => {
  const fixture = publicationFixture();
  fixture.tr = null;
  const result = comparePublication(fixture);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.summary.exactMatches, 30);
  assert.equal(report.summary.reviewRequired, 0);
  assert.equal(report.summary.absentPublications, 1);
  assert.equal(report.locales.tr.status, "absent-publication");
  assert.equal(report.locales.en.publishedVersion, 4);
  assert.equal(report.locales.en.fields["hero.deviceTitle"], "exact-match");
  assert.ok(!result.stdout.includes(getCopy("en").hero.deviceDescription));
});

test("offline home publication comparison reports differences for review, not automatic semantic conclusions", () => {
  const fixture = publicationFixture();
  fixture.en.fields["demo.bullets.1"] = "Synthetic different public wording.";
  fixture.it.fields["hero.deviceTitle"] = "Another synthetic title.";
  const result = comparePublication(fixture);
  assert.equal(result.status, 2, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.summary.exactMatches, 34);
  assert.equal(report.summary.reviewRequired, 2);
  assert.equal(report.locales.en.fields["demo.bullets.1"], "review-required");
  assert.equal(report.locales.it.fields["hero.deviceTitle"], "review-required");
  assert.ok(!result.stdout.includes("Synthetic different public wording."));
});

test("offline home publication comparison rejects incomplete, private, invalid or oversized input without echo", () => {
  const missing = publicationFixture(); delete missing.es;
  const privateInput = publicationFixture(); privateInput.en.draft = "SYNTHETIC_PRIVATE_VALUE";
  const privateField = publicationFixture(); privateField.tr.fields.token = "SYNTHETIC_PRIVATE_VALUE";
  const invalidVersion = publicationFixture(); invalidVersion.id.publishedVersion = 0;
  const missingField = publicationFixture(); delete missingField.pt.fields["demo.title"];
  const invalidField = publicationFixture(); invalidField.it.fields["demo.title"] = null;
  for (const input of [missing, privateInput, privateField, invalidVersion, missingField, invalidField, "{invalid", "x".repeat(131_073)]) {
    const result = comparePublication(input);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.match(result.stderr, /^HOME_PUBLICATION_INPUT_INVALID\s*$/);
    assert.ok(!result.stderr.includes("SYNTHETIC_PRIVATE_VALUE"));
  }
  const extraArgument = comparePublication(publicationFixture(), ["unexpected"]);
  assert.equal(extraArgument.status, 1);
  assert.equal(extraArgument.stdout, "");
  assert.match(extraArgument.stderr, /^HOME_PUBLICATION_INPUT_INVALID\s*$/);
});
