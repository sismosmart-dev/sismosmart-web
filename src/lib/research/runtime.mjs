// Runtime-only values; an approved notice and a finite collection window are
// required for activation. No defaults for credentials or legal disclosures.
const locales = ["en", "tr", "es", "id", "pt", "it"];
const validToken = (value) => typeof value === "string" && /^[A-Za-z0-9_-]{32,256}$/.test(value);
export const researchRuntimeKeys = Object.freeze([
  "RESEARCH_ENABLED", "RESEARCH_NOTICE_B64", "RESEARCH_DB_NAME",
  "RESEARCH_DB_WRITE_USER", "RESEARCH_DB_WRITE_PASSWORD",
  "RESEARCH_DB_READ_USER", "RESEARCH_DB_READ_PASSWORD", "RESEARCH_ADMIN_TOKEN",
]);
export function getResearchNotice(env = process.env) {
  try {
    const encoded = env.RESEARCH_NOTICE_B64;
    if (!encoded || encoded.length > 100_000 || !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
    const data = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!data || typeof data.version !== "string" || !/^[A-Za-z0-9._-]{1,64}$/.test(data.version) ||
      typeof data.closeAt !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(data.closeAt) || !Number.isFinite(Date.parse(data.closeAt)) ||
      new Date(data.closeAt).toISOString() !== (data.closeAt.includes(".") ? data.closeAt : data.closeAt.replace(/Z$/, ".000Z")) ||
      !locales.every((locale) => typeof data.text?.[locale] === "string" &&
        data.text[locale].trim().length >= 100 && data.text[locale].length <= 8000)) return null;
    return { version: data.version, closeAt: data.closeAt, text: Object.fromEntries(locales.map(locale => [locale, data.text[locale]])) };
  } catch { return null; }
}
export function getResearchDatabase(role, env = process.env) {
  const name = env.RESEARCH_DB_NAME;
  const user = role === "write" ? env.RESEARCH_DB_WRITE_USER : env.RESEARCH_DB_READ_USER;
  const password = role === "write" ? env.RESEARCH_DB_WRITE_PASSWORD : env.RESEARCH_DB_READ_PASSWORD;
  if (!name || !user || !password || !/^[A-Za-z0-9_]+$/.test(name) ||
    !/^[A-Za-z0-9_]+$/.test(user) || /^(root|admin|mysql)$/i.test(user) ||
    env.RESEARCH_DB_WRITE_USER === env.RESEARCH_DB_READ_USER ||
    env.RESEARCH_DB_WRITE_PASSWORD === env.RESEARCH_DB_READ_PASSWORD ||
    name === env.CMS_DB_NAME || user === env.CMS_DB_USER ||
    password === env.CMS_DB_PASSWORD) return null;
  return { host: "localhost", port: 3306, database: name, user, password, timezone: "Z" };
}
export function validateResearchRuntimeConfiguration(env = process.env) {
  if (env.RESEARCH_ENABLED && !["true", "false"].includes(env.RESEARCH_ENABLED)) throw new Error("RESEARCH_INVALID_FLAG");
  if (env.RESEARCH_ENABLED !== "true") return;
  if (!getResearchNotice(env) || !getResearchDatabase("write", env) || !getResearchDatabase("read", env) ||
    !validToken(env.RESEARCH_ADMIN_TOKEN) || env.RESEARCH_ADMIN_TOKEN === env.CMS_ADMIN_TOKEN) throw new Error("RESEARCH_CONFIG_INCOMPLETE");
}
export function getActiveResearch(env = process.env, now = Date.now()) {
  if (env.RESEARCH_ENABLED !== "true") return null;
  try {
    validateResearchRuntimeConfiguration(env);
    const notice = getResearchNotice(env);
    return notice && Date.parse(notice.closeAt) > now ? notice : null;
  } catch { return null; }
}
export function validResearchAdminToken(env = process.env) {
  return validToken(env.RESEARCH_ADMIN_TOKEN) && env.RESEARCH_ADMIN_TOKEN !== env.CMS_ADMIN_TOKEN;
}
