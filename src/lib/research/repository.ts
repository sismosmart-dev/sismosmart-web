import type { Pool, RowDataPacket } from "mysql2/promise";
import { createHash } from "node:crypto";
import type { ResearchRequest } from "@/lib/research/questions";

export type ResponseRecord = {
  survey_version: string; notice_version: string; locale: string; country: string;
  channel: string; answers_json: string; received_at: Date | string; row_id: string;
};
type Db = Pick<Pool, "execute" | "query">;
export async function storeResearchResponse(db: Db, input: ResearchRequest, now = new Date()) {
  const { submissionId } = input;
  const payload = { ...input, submissionId: undefined, website: undefined };
  // Stable schema order, sorted multi-select arrays, no transport-only honeypot.
  const hash = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  try {
    await db.execute({
      sql: "INSERT INTO research_response (submission_id,payload_hash,survey_version,notice_version,locale,country,channel,answers_json,received_at) VALUES (?,?,?,?,?,?,?,?,?)",
      timeout: 3000,
    }, [submissionId, hash, input.version, input.noticeVersion, input.locale, input.country,
      input.channel, JSON.stringify(input.answers), now]);
    return "stored" as const;
  } catch (error) {
    if (!(error instanceof Error) || !("code" in error) || error.code !== "ER_DUP_ENTRY") throw error;
    const [rows] = await db.execute<RowDataPacket[]>({
      sql: "SELECT payload_hash FROM research_response WHERE submission_id = ?",
      timeout: 3000,
    }, [submissionId]);
    return rows.length === 1 && rows[0].payload_hash === hash ? "stored" as const : "conflict" as const;
  }
}
export async function readResearchPage(db: Db, after: string, limit = 500) {
  const [rows] = await db.execute<RowDataPacket[]>({
    sql: "SELECT row_id,survey_version,notice_version,locale,country,channel,answers_json,received_at FROM research_response WHERE row_id > ? ORDER BY row_id LIMIT ?",
    timeout: 3000,
  }, [after, limit]);
  return rows as unknown as ResponseRecord[];
}
export async function readResearchCounts(db: Db) {
  const [rows] = await db.query<RowDataPacket[]>({
    sql: "SELECT survey_version, notice_version, country, locale, channel, COUNT(*) AS total FROM research_response GROUP BY survey_version,notice_version,country,locale,channel ORDER BY survey_version,notice_version,country,locale,channel",
    timeout: 3000,
  });
  return rows.map(row => ({
    version: String(row.survey_version), noticeVersion: String(row.notice_version), country: String(row.country), locale: String(row.locale),
    channel: String(row.channel), total: String(row.total),
  }));
}
