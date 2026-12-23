import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

import {
  browserQualityPageScenarios,
  sanitizeBrowserResult,
} from "./browser-quality-lib.mjs";

import {
  browserQualityRevision,
  resolveBrowserExecutable,
} from "./browser-quality-executable.mjs";
export {
  browserQualityRevision,
  getBrowserExecutableCandidates,
  resolveBrowserExecutable,
} from "./browser-quality-executable.mjs";
import {
  safeFailureMessage,
  startMockReceiver,
  startNextServer,
} from "./browser-quality-server.mjs";
export { isAddressInUseFailure } from "./browser-quality-server.mjs";
import { runDocumentLanguageScenarios, runPageScenario } from "./browser-quality-page.mjs";
import { runPilotValidationScenarios, runContactValidationScenarios, runFormReliabilityScenarios, runFormPrivacyScenarios, runFormScenarios } from "./browser-quality-forms.mjs";
import {
  runConsentScenario,
  runContentNegotiationScenario,
  runCspScenario,
  runKeyboardScenarios,
  runMobileMenuInterruptedActivation,
  runMobileMenuScrollScenario,
  runMobileMenuPositionScenarios,
  runMobileMenuFallbackScenario,
  runPilotApplicationJourney,
  runNavigationScenario,
  runLanguageSuggestionScenario,
} from "./browser-quality-interactions.mjs";
import { runJourneyAnalyticsScenarios } from "./browser-quality-journey.mjs";
import { publishBrowserQualityReport } from "./browser-quality-report.mjs";
export { formatBrowserSafeSummary } from "./browser-quality-report.mjs";

const require = createRequire(import.meta.url);
const PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

async function readAxeSource() {
  const axePath = require.resolve("axe-core/axe.min.js");
  return fs.readFile(axePath, "utf8");
}

export async function runBrowserQuality() {
  await fs.access(path.join(PROJECT_ROOT, ".next", "BUILD_ID"));
  const browserExecutable = await resolveBrowserExecutable();
  const axeSource = await readAxeSource();
  const mock = await startMockReceiver();
  let app = null;
  let browser = null;
  const blockedExternalHosts = new Set();
  const scenarios = [];
  const failures = [];

  try {
    app = await startNextServer(mock.baseUrl);
    browser = await puppeteer.launch({
      args: ["--disable-dev-shm-usage", "--no-sandbox"],
      executablePath: browserExecutable,
      headless: true,
    });

    for (const scenario of browserQualityPageScenarios) {
      try {
        scenarios.push(await runPageScenario({
          axeSource,
          baseUrl: app.baseUrl,
          blockedExternalHosts,
          browser,
          colorScheme: scenario.colorScheme,
          key: scenario.key,
          locale: scenario.locale,
          routePath: scenario.path,
          viewport: scenario.viewport,
        }));
      } catch (error) {
        failures.push({
          key: scenario.key,
          message: safeFailureMessage(error),
        });
      }
    }


    for (const [key, task] of [
      ["document-language", () => runDocumentLanguageScenarios({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["content-negotiation", () => runContentNegotiationScenario({ baseUrl: app.baseUrl })],
      ["csp-inline-handlers", () => runCspScenario({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["mobile-menu-scroll", () => runMobileMenuScrollScenario({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["mobile-menu-position", () => runMobileMenuPositionScenarios({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["mobile-menu-no-script", () => runMobileMenuFallbackScenario({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["keyboard", () => runKeyboardScenarios({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["mobile-menu-interrupted-activation", () => runMobileMenuInterruptedActivation({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["pilot-application", () => runPilotApplicationJourney({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      [
        "navigation",
        () =>
          runNavigationScenario({
            baseUrl: app.baseUrl,
            blockedExternalHosts,
            browser,
          }),
      ],
      ["language-suggestion", () => runLanguageSuggestionScenario({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      [
        "consent",
        () =>
          runConsentScenario({
            baseUrl: app.baseUrl,
            blockedExternalHosts,
            browser,
          }),
      ],
      ["journey-analytics", () => runJourneyAnalyticsScenarios({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["form-privacy", () => runFormPrivacyScenarios({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["pilot-validation", () => runPilotValidationScenarios({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      ["contact-validation", () => runContactValidationScenarios({ baseUrl: app.baseUrl, blockedExternalHosts, browser })],
      [
        "form-reliability",
        () => runFormReliabilityScenarios({ baseUrl: app.baseUrl, blockedExternalHosts, browser }),
      ],
      [
        "forms",
        () =>
          runFormScenarios({
            baseUrl: app.baseUrl,
            blockedExternalHosts,
            browser,
            records: mock.records,
          }),
      ],
    ]) {
      try {
        const result = await task();
        scenarios.push(...(Array.isArray(result) ? result : [result]));
      } catch (error) {
        failures.push({ key, message: safeFailureMessage(error) });
      }
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (app) await app.stop().catch(() => {});
    await mock.close().catch(() => {});
  }

  const report = sanitizeBrowserResult({
    blockedExternalHosts: [...blockedExternalHosts].sort(),
    browserRevision: browserQualityRevision,
    failures,
    forwarding: mock.records,
    generatedAt: new Date().toISOString(),
    ok: failures.length === 0,
    scenarios,
    schemaVersion: 1,
  });
  await publishBrowserQualityReport(report);
  return { exitCode: report.ok ? 0 : 1, report };
}

async function main() {
  const result = await runBrowserQuality();
  process.exitCode = result.exitCode;
}

const isCli =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  main().catch((error) => {
    console.error(`Browser quality audit failed: ${safeFailureMessage(error)}`);
    process.exitCode = 1;
  });
}
