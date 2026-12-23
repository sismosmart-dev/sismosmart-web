import { NextResponse, type NextRequest } from "next/server";
import { getClientKey, RateLimiter, readLimitedJsonBody } from "@/app/api/_lib/validation";
import { researchRequestSchema, type ResearchRequest } from "@/lib/research/questions";
import type { getActiveResearch } from "@/lib/research/runtime.mjs";
import { siteConfig } from "@/lib/site";

const headers = { "Cache-Control": "no-store" };
const fail = (code: string, status: number) => NextResponse.json({ ok: false, code }, {status, headers});

export function createResearchHandler(deps: {active: typeof getActiveResearch; store: (data: ResearchRequest) => Promise<"stored" | "conflict">}) {
  const limiter = new RateLimiter();
  return async function handleResearchRequest(request: NextRequest) {
    const active = deps.active();
    if (!active) return fail("RESEARCH_CLOSED", 503);
    const origin = request.headers.get("origin");
    if (origin && origin !== siteConfig.url && origin !== new URL(request.url).origin) return fail("ORIGIN_FORBIDDEN", 403);
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return fail("JSON_REQUIRED", 415);
    const key = getClientKey(request.headers.get("cf-connecting-ip"), request.headers.get("x-forwarded-for"), request.headers.get("x-real-ip"));
    if (limiter.isLimited(key)) return fail("RATE_LIMITED", 429);
    const body = await readLimitedJsonBody(request, 16 * 1024);
    if (!body.ok) return fail(body.code, body.code === "PAYLOAD_TOO_LARGE" ? 413 : body.code === "REQUEST_BODY_TIMEOUT" ? 408 : 400);
    const parsed = researchRequestSchema.safeParse(body.value);
    if (!parsed.success) return fail("VALIDATION_FAILED", 400);
    if (parsed.data.noticeVersion !== active.version || deps.active()?.version !== active.version) return fail("NOTICE_CHANGED", 409);
    try {
      const outcome = await deps.store(parsed.data);
      if (outcome === "conflict") return fail("SUBMISSION_CONFLICT", 409);
      return NextResponse.json({ok: true}, {headers});
    } catch {
      // Never log the SQL, payload, network identifier or credentials.
      console.error("RESEARCH_STORE_UNAVAILABLE");
      return fail("RESEARCH_UNAVAILABLE", 503);
    }
  };
}
