import { createResearchHandler } from "@/lib/research/handler";
import { getActiveResearch } from "@/lib/research/runtime.mjs";
import { researchPool } from "@/lib/research/storage";
import { storeResearchResponse } from "@/lib/research/repository";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = createResearchHandler({
  active: getActiveResearch,
  async store(data) {
    const pool = await researchPool("write");
    if (!pool) throw new Error("RESEARCH_STORE_DISABLED");
    return storeResearchResponse(pool, data);
  },
});
