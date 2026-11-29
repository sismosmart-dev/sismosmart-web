import { createHash, timingSafeEqual } from "node:crypto";

import { isCmsAdminToken } from "./token-format.mjs";

/** A separate 32–256 character URL-safe random CMS token is required for admin actions. */
export function authorizeContentAdmin(
  authorization: string | null,
  configuredToken: string | undefined = process.env.CMS_ADMIN_TOKEN,
) {
  if (!isCmsAdminToken(configuredToken)) return false;
  const presented = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!isCmsAdminToken(presented)) return false;
  const expected = createHash("sha256").update(configuredToken).digest();
  const actual = createHash("sha256").update(presented).digest();
  return timingSafeEqual(expected, actual) && presented.length === configuredToken.length;
}

export function sameOrigin(origin: string | null, configured: string = "https://sismosmart.com") {
  if (!origin) return true; // CLI server-to-server Bearer access has no browser Origin.
  try { return new URL(origin).origin === new URL(configured).origin; } catch { return false; }
}
