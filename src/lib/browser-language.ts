import { isLocale, type Locale } from "@/lib/site";

/**
 * Prefer a user's explicit selection over their browser's ordered language
 * list. Never infer language from IP or force a redirect. Dedicated /{locale}
 * routes, sitemap and hreflang remain independent of this optional hint.
 */
export function browserPreferredLocale(
  browserLanguages: readonly string[],
): Locale | null {
  for (const value of browserLanguages) {
    const code = value.trim().toLowerCase().split(/[-_]/, 1)[0];
    if (isLocale(code)) return code;
  }
  return null;
}

export function suggestedLocale(
  currentLocale: Locale,
  storedPreference: string | null,
  browserLanguages: readonly string[],
): Locale | null {
  if (currentLocale !== "en") return null;
  const choice = storedPreference && isLocale(storedPreference)
    ? storedPreference
    : browserPreferredLocale(browserLanguages);
  return choice && choice !== currentLocale ? choice : null;
}
