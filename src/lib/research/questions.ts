import { z } from "zod";
import { locales } from "@/lib/site";

export const researchVersion = "home-tr-v0.2" as const;
export const researchChannels = ["direct", "whatsapp", "linkedin", "instagram", "community", "other"] as const;
export const responseOptions = {
  q2: ["owner", "tenant", "family", "other", "decline"],
  q3: ["none", "once", "multiple", "unknown", "decline"],
  q4: ["official", "app", "news", "management", "expert", "other", "none", "decline"],
  q5: ["text", "none", "unknown", "decline"],
  q6: ["1", "2", "3", "4", "5", "unknown", "decline"],
  q7: ["installation", "privacy", "maintenance", "false_alarm", "price", "other", "none", "decline"],
  q8: ["event", "history", "expert_share", "other", "none", "unknown", "decline"],
  q9: ["0", "1_2499", "2500_4999", "5000_9999", "10000_plus", "unknown", "decline"],
  q10: ["reference_test", "independent", "warranty", "experience", "expert", "other", "none", "unknown", "decline"],
  q11: ["text", "unknown", "decline"],
} as const;

const exclusive = new Set(["none", "unknown", "decline"]);
function multi<const T extends readonly [string, ...string[]]>(options: T) {
  return z.array(z.enum(options)).min(1).max(options.length).refine(
    (values) => new Set(values).size === values.length &&
      (values.length === 1 || values.every((value) => !exclusive.has(value))),
    { message: "Choose distinct options; exclusive choices must stand alone." },
  ).transform((values) => [...values].sort());
}
const text = z.string().trim().max(500);
const answerShape = {
  q2: z.enum(responseOptions.q2),
  q3: z.enum(responseOptions.q3),
  q4: multi(responseOptions.q4),
  q5: z.enum(responseOptions.q5),
  q5Text: text.optional().default(""),
  q6: z.enum(responseOptions.q6),
  q7: multi(responseOptions.q7),
  q8: multi(responseOptions.q8),
  q9: z.enum(responseOptions.q9),
  q10: multi(responseOptions.q10),
  q11: z.enum(responseOptions.q11),
  q11Text: text.optional().default(""),
  q12: text.optional().default(""),
};
function checkText(data: { q5: string; q5Text: string; q11: string; q11Text: string }, ctx: z.RefinementCtx) {
  for (const [choice, value, path] of [[data.q5, data.q5Text, "q5Text"], [data.q11, data.q11Text, "q11Text"]]) {
    if ((choice === "text") !== Boolean(value)) ctx.addIssue({ code: "custom", path: [path], message: "Text must match the selected answer." });
  }
}
export const researchRequestSchema = z.strictObject({
  version: z.literal(researchVersion),
  noticeVersion: z.string().regex(/^[A-Za-z0-9._-]{1,64}$/),
  submissionId: z.uuidv4(),
  locale: z.enum(locales),
  country: z.literal("TR"),
  adult: z.literal(true),
  voluntary: z.literal(true),
  firstParticipation: z.literal(true),
  channel: z.enum(researchChannels),
  website: z.literal("").optional(),
  answers: z.strictObject(answerShape).superRefine(checkText),
});
export const problemSchema = z.strictObject({
  q2: answerShape.q2, q3: answerShape.q3, q4: answerShape.q4,
  q5: answerShape.q5, q5Text: answerShape.q5Text, q6: answerShape.q6, q7: answerShape.q7,
}).superRefine((data, ctx) => {
  if ((data.q5 === "text") !== Boolean(data.q5Text)) ctx.addIssue({code:"custom",path:["q5Text"],message:"Text must match the selected answer."});
});
export type ResearchRequest = z.infer<typeof researchRequestSchema>;
export type ResearchQuestionId = keyof typeof responseOptions;
export function researchChannel(value: string | undefined) {
  return researchChannels.find((entry) => entry === value) ?? "direct";
}

// Issue paths read ["q4"] for one step and ["answers", "q11Text"] for a full request.
export function firstInvalidQuestion(issues: readonly { path: PropertyKey[] }[]): ResearchQuestionId | null {
  const invalid = new Set(issues.flatMap((issue) => issue.path.map((part) => String(part).replace(/Text$/, ""))));
  return (Object.keys(responseOptions) as ResearchQuestionId[]).find((question) => invalid.has(question)) ?? null;
}
