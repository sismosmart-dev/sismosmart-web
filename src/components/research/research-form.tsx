"use client";
import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/field";
import { withBasePath } from "@/lib/base-path";
import { researchCopy, getQuestionOptions } from "@/lib/research/copy";
import { firstInvalidQuestion, problemSchema, researchRequestSchema, researchVersion, type ResearchQuestionId } from "@/lib/research/questions";
import type { Locale } from "@/lib/site";

type Props = { locale: Locale; channel: string; noticeVersion: string; notice: string };
type Answers = Record<string, string | string[]>;
const multiQuestions = new Set(["q4","q7","q8","q10"]);
const firstQuestions = ["q2","q3","q4","q5","q6","q7"] as const;
const laterQuestions = ["q8","q9","q10","q11"] as const;
const exclusive = new Set(["none","unknown","decline"]);
const subscribe = () => () => {};
const hydratedSnapshot = () => true;
const serverSnapshot = () => false;

export function ResearchForm({locale, channel, noticeVersion, notice}: Props) {
  const copy = researchCopy[locale];
  const hydrated = useSyncExternalStore(subscribe, hydratedSnapshot, serverSnapshot);
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState<Answers>({});
  const [error,setError] = useState("");
  const [errorAt,setErrorAt] = useState<ResearchQuestionId | null>(null);
  const [busy,setBusy] = useState(false);
  const [attempted,setAttempted] = useState(false);
  const [blocked,setBlocked] = useState(false);
  const id = useRef<string | null>(null);
  const pending = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  function move(next: number) {
    setError("");
    setErrorAt(null);
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  }
  function fail(message: string, at: ResearchQuestionId | null = null) {
    setError(message);
    setErrorAt(at);
    requestAnimationFrame(() => errorRef.current?.focus());
  }
  function choose(question: ResearchQuestionId,value: string,checked: boolean) {
    if (question === errorAt) {setError("");setErrorAt(null);}
    setAnswers(previous => {
      if (!multiQuestions.has(question)) {
        const next = {...previous,[question]:value};
        if ((question === "q5" || question === "q11") && value !== "text") next[question+"Text"] = "";
        return next;
      }
      const current = Array.isArray(previous[question]) ? previous[question] as string[] : [];
      const values = !checked ? current.filter(entry=>entry!==value) : exclusive.has(value) ? [value] :
        [...current.filter(entry=>!exclusive.has(entry) && entry!==value),value];
      return {...previous,[question]:values};
    });
  }
  function textField(key: string, label: string, required = false) {
    return <label className="block space-y-2 text-sm font-medium text-fg"><span>{label}</span>
      <TextArea name={key} rows={3} maxLength={500} required={required} disabled={busy || attempted}
        value={typeof answers[key] === "string" ? answers[key] : ""}
        onChange={event=>setAnswers(previous=>({...previous,[key]:event.target.value}))}/>
    </label>;
  }
  function errorMessage() {
    return <p ref={errorRef} tabIndex={-1} role="alert" className="rounded-md border border-danger/40 p-3 text-danger">{error}</p>;
  }
  function question(q: ResearchQuestionId) {
    const multiple = multiQuestions.has(q);
    return <fieldset className="space-y-2 rounded-lg border border-border p-4" key={q} disabled={busy || attempted}>
      <legend className="px-2 font-semibold text-fg">{q.slice(1)}. {copy.questions[q]}</legend>
      {errorAt===q && errorMessage()}
      {multiple && <p className="text-sm text-fg-muted">{copy.exclusive}</p>}
      {getQuestionOptions(locale,q).map(option=>{
        const selected = answers[q];
        const checked = Array.isArray(selected) ? selected.includes(option.value) : selected===option.value;
        return <label className="flex min-h-11 items-start gap-3 py-2 text-fg" key={option.value}>
          <input className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary-600)]" name={q}
            type={multiple?"checkbox":"radio"} value={option.value} checked={checked}
            required={!multiple} onChange={event=>choose(q,option.value,event.target.checked)}/>
          <span>{option.label}</span>
        </label>;
      })}
      {(q==="q5" || q==="q11") && answers[q]==="text" && textField(q+"Text",copy.details,true)}
      {q==="q9" && <p className="text-sm text-fg-muted">{copy.priceNote}</p>}
    </fieldset>;
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || blocked) return;
    const data = new FormData(event.currentTarget);
    if (step===0) {
      if (!["adult","resident","first","voluntary"].every(key=>data.get(key)==="true")) {fail(copy.invalid);return;}
      move(1);return;
    }
    if (step===1) {
      const result = problemSchema.safeParse(Object.fromEntries(Object.entries(answers).filter(([key])=>
        [...firstQuestions,"q5Text"].includes(key as typeof firstQuestions[number] | "q5Text"))));
      if (!result.success) {fail(copy.invalid,firstInvalidQuestion(result.error.issues));return;}
      move(2);return;
    }
    if (!crypto.randomUUID) {fail(copy.error);return;}
    const submissionId = id.current ??= crypto.randomUUID();
    const parsed = researchRequestSchema.safeParse({version:researchVersion,noticeVersion,submissionId,locale,
      country:"TR",adult:true,voluntary:true,firstParticipation:true,channel,
      website:data.get("website") ?? "",answers});
    if (!parsed.success) {fail(copy.invalid,firstInvalidQuestion(parsed.error.issues));return;}
    pending.current=true;setBusy(true);setAttempted(true);setError("");
    try {
      const response = await fetch(withBasePath("/api/research"),{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify(parsed.data),redirect:"error",signal:AbortSignal.timeout(15000)});
      const body = await response.json().catch(()=>null);
      if (response.ok && body?.ok===true) {setAnswers({});move(3);return;}
      if (response.status===409) {setBlocked(true);fail(copy.conflict);return;}
      // Freeze the exact payload after any network attempt; retry uses the same ID.
      fail(copy.error);
    } catch {fail(copy.error);}
    finally {pending.current=false;setBusy(false);}
  }
  if (step===3) return <section className="rounded-lg border border-border bg-surface p-6" aria-live="polite"><h2 tabIndex={-1} ref={heading} className="text-xl font-semibold">{copy.thanks}</h2></section>;
  return <>
    <noscript><p>{copy.noJs}</p></noscript>
    <form onSubmit={submit} method="post" action={withBasePath("/api/research")} className="space-y-6">
      <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold">{step+1}/3 · {step===0?copy.start:step===1?copy.problem:copy.concept}</h2>
      {step===0 && <>
        <div className="whitespace-pre-wrap rounded-lg border border-border p-4 text-sm leading-7">{notice}</div>
        <p className="text-sm text-fg-muted">{copy.privateText}</p>
        {([["voluntary",copy.consent],["adult",copy.adult],["resident",copy.resident],["first",copy.first]] as const).map(([name,label])=>
          <label className="flex min-h-11 items-start gap-3 text-fg" key={name}><input className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary-600)]" name={name} type="checkbox" value="true" required/><span>{label}</span></label>)}
      </>}
      {step===1 && firstQuestions.map(question)}
      {step===2 && <>
        <p className="rounded-lg border border-border p-4 leading-7">{copy.conceptText}</p>
        {laterQuestions.map(question)}
        {textField("q12","12. "+copy.questions.q12+" ("+copy.optional+")")}
        <p className="text-sm text-fg-muted">{copy.privateText}</p>
        <label hidden aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
      </>}
      {error && !errorAt && errorMessage()}
      <div className="flex flex-wrap gap-3">
        {step>0 && !attempted && <button type="button" className="min-h-11 rounded-md border border-border px-4" onClick={()=>move(step-1)}>{copy.back}</button>}
        <Button type="submit" disabled={!hydrated || busy || blocked}>{busy?copy.sending:step===0?copy.start:step===1?copy.next:copy.submit}</Button>
      </div>
    </form>
  </>;
}
