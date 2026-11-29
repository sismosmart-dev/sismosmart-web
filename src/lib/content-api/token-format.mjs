/** @param {unknown} value @returns {value is string} */
export function isCmsAdminToken(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{32,256}$/.test(value);
}