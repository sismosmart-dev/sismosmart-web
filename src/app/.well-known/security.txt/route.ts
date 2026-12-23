import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

// RFC 9116. Renew the expiry before it passes.
const body = [
  "Contact: https://github.com/sismosmart-dev/sismosmart-web/security/policy",
  "Expires: 2027-12-01T00:00:00Z",
  "Policy: https://github.com/sismosmart-dev/sismosmart-web/security/policy",
  "Preferred-Languages: en, tr",
  `Canonical: ${siteConfig.url}/.well-known/security.txt`,
  "",
].join("\n");

export function GET() {
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
