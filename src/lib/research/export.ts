import type { ResponseRecord } from "@/lib/research/repository";

const fields = ["q2","q3","q4","q5","q5Text","q6","q7","q8","q9","q10","q11","q11Text","q12"] as const;
export function csvCell(input: unknown) {
  let value = Array.isArray(input) ? input.join(";") : String(input ?? "");
  // Quoting alone does not protect a spreadsheet from executing formulas.
  if (/^[\s\uFEFF]*[=+\-@]/u.test(value) || /^[\t\r\n]/.test(value)) value = "'" + value;
  return '"' + value.replaceAll('"', '""') + '"';
}
export function researchCsv(rows: ResponseRecord[]) {
  const header = ["row_id","survey_version","notice_version","locale","country","channel","received_at",...fields];
  return "\uFEFF" + [header.map(csvCell).join(","), ...rows.map(row => {
    const answers = JSON.parse(row.answers_json) as Record<string, unknown>;
    return [row.row_id,row.survey_version,row.notice_version,row.locale,row.country,row.channel,
      new Date(row.received_at).toISOString(),...fields.map(key => answers[key])].map(csvCell).join(",");
  })].join("\r\n") + "\r\n";
}
