import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { validResearchAdminToken } from "@/lib/research/runtime.mjs";
import type { readResearchCounts, ResponseRecord } from "@/lib/research/repository";
import { researchCsv } from "@/lib/research/export";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const fail = (code: string, status: number) => NextResponse.json({ok:false,code}, {status,headers});
const digest = (value: string) => createHash("sha256").update(value).digest();

export function createResearchAdminHandler(deps: {env: NodeJS.ProcessEnv; counts: () => ReturnType<typeof readResearchCounts>; page: (after: string) => Promise<ResponseRecord[]>}) {
  return async function handleResearchAdmin(request: Request) {
    if (!validResearchAdminToken(deps.env)) return fail("RESEARCH_UNAVAILABLE", 503);
    const presented = request.headers.get("authorization")?.slice(0, 300) ?? "";
    if (!timingSafeEqual(digest(presented), digest("Bearer " + deps.env.RESEARCH_ADMIN_TOKEN))) return fail("NOT_AUTHORIZED", 401);
    if (request.headers.has("origin")) return fail("SERVER_CLIENT_REQUIRED", 403);
    const params = new URL(request.url).searchParams;
    const format = params.get("format") ?? "summary";
    const after = params.get("after") ?? "0";
    if (!["summary","csv"].includes(format) || !/^(0|[1-9]\d{0,19})$/.test(after) ||
        BigInt(after) > BigInt("18446744073709551615")) return fail("VALIDATION_FAILED", 400);
    try {
      if (format === "summary") return NextResponse.json({ok:true,counts:await deps.counts()}, {headers});
      const rows = await deps.page(after);
      return new Response(researchCsv(rows), {headers:{
        ...headers,"Content-Type":"text/csv; charset=utf-8",
        "Content-Disposition":'attachment; filename="research-responses.csv"',
        "X-Next-Cursor": rows.length === 500 ? String(rows.at(-1)!.row_id) : "",
      }});
    } catch {
      console.error("RESEARCH_EXPORT_UNAVAILABLE");
      return fail("RESEARCH_UNAVAILABLE", 503);
    }
  };
}
