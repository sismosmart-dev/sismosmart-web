import { createResearchAdminHandler } from "@/lib/research/admin-handler";
import { researchPool } from "@/lib/research/storage";
import { readResearchCounts, readResearchPage } from "@/lib/research/repository";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function reader() {
  const pool = await researchPool("read");
  if (!pool) throw new Error("RESEARCH_READER_DISABLED");
  return pool;
}
export const GET = createResearchAdminHandler({
  env: process.env,
  async counts() { return readResearchCounts(await reader()); },
  async page(after) { return readResearchPage(await reader(), after); },
});
