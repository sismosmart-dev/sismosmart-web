import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { ResearchForm } from "@/components/research/research-form";
import { withBasePath } from "@/lib/base-path";
import { isLocale, localeLabels, locales } from "@/lib/site";
import { researchCopy } from "@/lib/research/copy";
import { researchChannel } from "@/lib/research/questions";
import { getActiveResearch } from "@/lib/research/runtime.mjs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "SismoSmart Research", robots: { index:false, follow:false } };
type Props = {params:Promise<{locale:string}>;searchParams:Promise<{channel?:string|string[]}>};
export default async function ResearchPage({params,searchParams}:Props) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const {channel:rawChannel} = await searchParams;
  const channel = researchChannel(typeof rawChannel==="string"?rawChannel:undefined);
  const copy = researchCopy[locale];
  const active = getActiveResearch();
  return <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-8">
    <div className="flex items-center gap-3"><BrandMark/><span className="font-heading text-xl font-bold">SismoSmart</span></div>
    <nav aria-label={copy.language} className="flex flex-wrap gap-2">
      {locales.map(entry=><a key={entry} lang={entry} hrefLang={entry} aria-current={entry===locale?"page":undefined}
        className="inline-flex min-h-11 items-center rounded-md border border-border px-3 py-2 text-sm" href={withBasePath("/"+entry+"/research?channel="+channel)}>{localeLabels[entry]}</a>)}
    </nav>
    <h1 className="font-heading text-3xl font-bold">{copy.title}</h1>
    {active ? <><p className="leading-7 text-fg-muted">{copy.intro}</p>
      <ResearchForm locale={locale} channel={channel} noticeVersion={active.version} notice={active.text[locale]}/></> :
      <p role="status" className="rounded-lg border border-border p-6">{copy.closed}</p>}
  </main>;
}
