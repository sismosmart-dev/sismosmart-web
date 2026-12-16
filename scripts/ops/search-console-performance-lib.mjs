const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_TOP_LIST = 25;

function toFiniteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : 0;
}

function roundToTwoDecimals(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatUtcDate(date) {
  return date.toISOString().slice(0, 10);
}

function toUtcDate(value, label) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new Error(`Invalid ${label}: must be YYYY-MM-DD format`);
  }

  const [, yearText, monthText, dayText] = match;
  const date = new Date(
    Date.UTC(Number(yearText), Number(monthText) - 1, Number(dayText)),
  );

  if (formatUtcDate(date) !== value) {
    throw new Error(`Invalid ${label}: not a valid calendar date`);
  }

  return date;
}

export function parseSearchConsoleDate(value, label) {
  toUtcDate(value, label);
  return value;
}

export function resolvePerformancePeriod({
  now = new Date(),
  startDate,
  endDate,
} = {}) {
  if (Boolean(startDate) !== Boolean(endDate)) {
    throw new Error("Both startDate and endDate must be provided together");
  }

  if (startDate && endDate) {
    const parsedStart = parseSearchConsoleDate(startDate, "startDate");
    const parsedEnd = parseSearchConsoleDate(endDate, "endDate");
    if (parsedStart > parsedEnd) {
      throw new Error("startDate must be <= endDate");
    }
    return { startDate: parsedStart, endDate: parsedEnd };
  }

  const current = new Date(now);
  if (!Number.isFinite(current.getTime())) {
    throw new Error("Invalid current date");
  }

  const currentUtcDay = Date.UTC(
    current.getUTCFullYear(),
    current.getUTCMonth(),
    current.getUTCDate(),
  );
  const end = new Date(currentUtcDay - 3 * DAY_MS);
  const start = new Date(end.getTime() - 27 * DAY_MS);

  return {
    startDate: formatUtcDate(start),
    endDate: formatUtcDate(end),
  };
}

export function getPreviousPerformancePeriod(startDate, endDate) {
  const start = toUtcDate(startDate, "startDate");
  const end = toUtcDate(endDate, "endDate");
  if (start.getTime() > end.getTime()) {
    throw new Error("startDate must be <= endDate");
  }

  const inclusiveDays =
    Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1;
  const previousEnd = new Date(start.getTime() - DAY_MS);
  const previousStart = new Date(
    previousEnd.getTime() - (inclusiveDays - 1) * DAY_MS,
  );

  return {
    startDate: formatUtcDate(previousStart),
    endDate: formatUtcDate(previousEnd),
  };
}

function asRecord(value) {
  return value && typeof value === "object" ? value : {};
}

function extractKey(row) {
  const record = asRecord(row);
  return Array.isArray(record.keys) && record.keys.length > 0
    ? String(record.keys[0])
    : "";
}

export function normalizeSearchConsoleRows(rows) {
  if (!Array.isArray(rows)) return [];

  return rows.map((row) => {
    const record = asRecord(row);
    return {
      key: extractKey(record),
      clicks: toFiniteNumber(record.clicks),
      impressions: toFiniteNumber(record.impressions),
      ctrPercent: roundToTwoDecimals(toFiniteNumber(record.ctr) * 100),
      position: roundToTwoDecimals(toFiniteNumber(record.position)),
    };
  });
}

export function isBrandQuery(query) {
  if (typeof query !== "string") return false;
  const normalized = query.trim().replace(/\s+/g, " ");
  if (!normalized) return false;

  return (
    /(?:^|[^a-z0-9])sismo\s*smart(?:[^a-z0-9]|$)/i.test(normalized) ||
    /(?:https?:\/\/)?(?:www\.)?sismosmart\.com(?:\/|$)/i.test(normalized)
  );
}

function compareKeys(left, right) {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

function sortTopList(rows) {
  return rows
    .slice()
    .sort((left, right) => {
      if (right.impressions !== left.impressions) {
        return right.impressions - left.impressions;
      }
      if (right.clicks !== left.clicks) {
        return right.clicks - left.clicks;
      }
      return compareKeys(left.key, right.key);
    })
    .slice(0, MAX_TOP_LIST);
}

function extractTotals(rows) {
  const record = asRecord(Array.isArray(rows) ? rows[0] : null);
  return {
    clicks: toFiniteNumber(record.clicks),
    impressions: toFiniteNumber(record.impressions),
    ctrPercent: roundToTwoDecimals(toFiniteNumber(record.ctr) * 100),
    position: roundToTwoDecimals(toFiniteNumber(record.position)),
  };
}

function computeNonBrand(queries) {
  const nonBrandQueries = queries.filter((row) => !isBrandQuery(row.key));
  return {
    queryCount: nonBrandQueries.length,
    clicks: nonBrandQueries.reduce((sum, row) => sum + row.clicks, 0),
    impressions: nonBrandQueries.reduce(
      (sum, row) => sum + row.impressions,
      0,
    ),
  };
}

export function summarizePerformance({
  current = {},
  previous = null,
  startDate,
  endDate,
}) {
  const currentTotals = extractTotals(current.totals);
  const normalizedQueries = normalizeSearchConsoleRows(current.queries);
  const normalizedPages = normalizeSearchConsoleRows(current.pages);
  const normalizedCountries = normalizeSearchConsoleRows(current.countries);

  let comparison = null;
  if (previous) {
    const previousTotals = extractTotals(previous.totals);
    comparison = {
      previousPeriod: getPreviousPerformancePeriod(startDate, endDate),
      clicksDelta: currentTotals.clicks - previousTotals.clicks,
      impressionsDelta:
        currentTotals.impressions - previousTotals.impressions,
      ctrPointDelta: roundToTwoDecimals(
        currentTotals.ctrPercent - previousTotals.ctrPercent,
      ),
      positionDelta: roundToTwoDecimals(
        currentTotals.position - previousTotals.position,
      ),
    };
  }

  return {
    period: { startDate, endDate },
    totals: currentTotals,
    nonBrand: computeNonBrand(normalizedQueries),
    topQueries: sortTopList(normalizedQueries),
    topPages: sortTopList(normalizedPages),
    countries: sortTopList(normalizedCountries),
    comparison,
  };
}

// Google Search Analytics generative AI support was introduced on 2026-12-09.
// See https://developers.google.com/webmaster-tools/v1/searchanalytics/query.
// This is a *reporting* scope, not an OAuth permission or a ChatGPT/Claude metric.
const GENERATIVE_AI_START_DATE = "2026-05-18";
const GENERATIVE_AI_SEARCH_TYPES = new Set(["web", "webMultimodal", "discover"]);
const GENERATIVE_AI_DIMENSIONS = new Set(["page", "country", "device", "date"]);

export function buildGenerativeAiRequestBody({
  startDate,
  endDate,
  type = "web",
  dimensions = [],
}) {
  const start = parseSearchConsoleDate(startDate, "startDate");
  const end = parseSearchConsoleDate(endDate, "endDate");
  if (start > end) {
    throw new Error("startDate must be <= endDate");
  }
  if (start < GENERATIVE_AI_START_DATE) {
    throw new Error("Generative AI data is only available from 2026-05-18");
  }
  if (!GENERATIVE_AI_SEARCH_TYPES.has(type)) {
    throw new Error("Generative AI type must be web, webMultimodal or discover");
  }
  if (type === "discover" && dimensions.includes("device")) {
    throw new Error("Discover performance cannot be grouped by device");
  }
  if (!Array.isArray(dimensions) ||
      dimensions.some((dimension) => !GENERATIVE_AI_DIMENSIONS.has(dimension)) ||
      new Set(dimensions).size !== dimensions.length) {
    throw new Error("Unsupported Generative AI dimensions (query is unavailable)");
  }
  return {
    startDate: start,
    endDate: end,
    type,
    scope: "generativeAi",
    dimensions,
    rowLimit: 25000,
  };
}

function normalizeGenerativeAiRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => {
    const record = asRecord(row);
    return {
      key: extractKey(record),
      clicks: toFiniteNumber(record.clicks),
      impressions: toFiniteNumber(record.impressions),
      ctrPercent: roundToTwoDecimals(toFiniteNumber(record.ctr) * 100),
    };
  });
}

function aiTotals(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const record = asRecord(rows[0]);
  return {
    clicks: toFiniteNumber(record.clicks),
    impressions: toFiniteNumber(record.impressions),
    ctrPercent: roundToTwoDecimals(toFiniteNumber(record.ctr) * 100),
  };
}

export function summarizeGenerativeAiPerformance({
  current = {},
  previous = null,
  startDate,
  endDate,
  type = "web",
}) {
  const period = { startDate, endDate };
  // Validate reporting semantics even when summarizing synthetic test data.
  buildGenerativeAiRequestBody({ ...period, type });
  const totals = aiTotals(current.totals);
  const previousTotals = previous ? aiTotals(previous.totals) : null;
  return {
    period,
    type,
    scope: "generativeAi",
    hasReportedRows: totals !== null,
    totals,
    topPages: sortTopList(normalizeGenerativeAiRows(current.pages)),
    countries: sortTopList(normalizeGenerativeAiRows(current.countries)),
    devices: sortTopList(normalizeGenerativeAiRows(current.devices)),
    comparison: previous ? {
      previousPeriod: getPreviousPerformancePeriod(startDate, endDate),
      previousHasReportedRows: previousTotals !== null,
      clicksDelta: totals && previousTotals
        ? totals.clicks - previousTotals.clicks
        : null,
      impressionsDelta: totals && previousTotals
        ? totals.impressions - previousTotals.impressions
        : null,
      ctrPointDelta: totals && previousTotals
        ? roundToTwoDecimals(totals.ctrPercent - previousTotals.ctrPercent)
        : null,
    } : null,
  };
}
