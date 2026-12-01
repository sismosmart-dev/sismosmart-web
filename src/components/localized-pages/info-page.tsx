import type { RoutePagesCopy } from "@/lib/page-copy";
import { FrequencyTrend } from "@/components/frequency-trend";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { GuideLinks } from "@/components/guides/guide-links";
import { withBasePath } from "@/lib/base-path";
import { getPages } from "@/lib/pages";
import type { Locale } from "@/lib/site";
import type { GuideTranslationKey } from "@/lib/guides/types";

const technologyGuideKeys: readonly GuideTranslationKey[] = [
  "mems-accelerometers-seismic-monitoring",
  "building-natural-frequency-monitoring",
] as const;

export type InfoPageKey =
  | "glossary"
  | "investors"
  | "press"
  | "privacy"
  | "security"
  | "technology"
  | "terms";

// Labels for the technology page's structural-health chart. Kept here as a
// small dict rather than threaded through every locale's page copy, since the
// chart is specific to one page.
const frequencyTrendLabels: Record<
  Locale,
  { eyebrow: string; title: string; caption: string; baseline: string; event: string; guideLinksHeading?: string }
> = {
  tr: {
    eyebrow: "Yapı sağlığı",
    title: "Doğal frekans: temsili değişim",
    caption: "Bu şema gerçek ölçümleri değil, örnek verileri gösterir. Doğal frekanstaki değişimler mühendislere ek kanıt sağlayabilir; ancak tek başına hasarı veya bina güvenliğini belirlemez. Cihazın algılama ve yorumlama yetenekleri henüz pilotlarda doğrulanmalı.",
    baseline: "Referans seviye",
    event: "Örnek olay",
    guideLinksHeading: "MEMS algılama ve yapı davranışı rehberleri",
  },
  en: {
    eyebrow: "Structural health",
    title: "Natural frequency: illustrative trend",
    caption: "This schematic uses example data, not actual measurements. Changes in natural frequency may provide engineers with additional evidence, but do not by themselves establish damage or safety. Device detection and interpretation still need pilot validation.",
    baseline: "Reference baseline",
    event: "Example event",
    guideLinksHeading: "MEMS sensing and structural response guides",
  },
  es: {
    eyebrow: "Salud estructural",
    title: "Frecuencia natural: tendencia ilustrativa",
    caption: "Este esquema utiliza datos de ejemplo, no mediciones reales. Los cambios en la frecuencia natural pueden aportar evidencia adicional a los ingenieros, pero por sí solos no determinan daños ni seguridad. La detección y la interpretación del dispositivo aún requieren validación piloto.",
    baseline: "Nivel de referencia",
    event: "Evento de ejemplo",
  },
  it: {
    eyebrow: "Salute strutturale",
    title: "Frequenza naturale: andamento illustrativo",
    caption: "Questo schema usa dati di esempio, non misurazioni reali. Le variazioni della frequenza naturale possono fornire elementi aggiuntivi agli ingegneri, ma non determinano da sole danni o sicurezza. Il rilevamento e l'interpretazione da parte del dispositivo richiedono ancora una validazione pilota.",
    baseline: "Livello di riferimento",
    event: "Evento di esempio",
  },
  id: {
    eyebrow: "Kesehatan struktur",
    title: "Frekuensi alami: tren ilustratif",
    caption: "Skema ini menggunakan data contoh, bukan pengukuran nyata. Perubahan frekuensi alami dapat memberi bukti tambahan kepada insinyur, tetapi tidak dengan sendirinya menentukan kerusakan atau keamanan bangunan. Deteksi dan interpretasi perangkat masih perlu divalidasi melalui pilot.",
    baseline: "Garis acuan",
    event: "Contoh kejadian",
  },
  pt: {
    eyebrow: "Saúde estrutural",
    title: "Frequência natural: tendência ilustrativa",
    caption: "Este esquema usa dados de exemplo, não medições reais. Alterações na frequência natural podem fornecer evidências adicionais aos engenheiros, mas não determinam, por si só, danos nem segurança. A detecção e a interpretação pelo dispositivo ainda precisam de validação piloto.",
    baseline: "Nível de referência",
    event: "Evento de exemplo",
  },
};

export function InfoPage({
  locale,
  pageKey,
  pages,
}: {
  locale: Locale;
  pageKey: InfoPageKey;
  pages?: RoutePagesCopy;
}) {
  const page = (pages ?? getPages(locale))[pageKey];
  const trend = pageKey === "technology" ? frequencyTrendLabels[locale] : null;

  return (
    <main className="flex flex-1 flex-col gap-8 pb-16 pt-8 sm:gap-10 sm:pt-10" id="content">
      <PageHero
        description={page.description}
        eyebrow={page.eyebrow}
        title={page.title}
      />

      {trend ? (
        <section
          className="overflow-hidden rounded-xl border border-[rgba(114,174,127,0.2)] bg-primary-950 px-6 py-10 shadow-[var(--shadow-inverse)] sm:px-8"
          data-reveal
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-normal text-[var(--signal)]">
                {trend.eyebrow}
              </p>
              <h2 className="font-heading text-2xl tracking-normal text-white sm:text-3xl">
                {trend.title}
              </h2>
              <p className="text-base leading-7 text-emerald-50/80">{trend.caption}</p>
            </div>
            <div className="overflow-hidden rounded-lg border border-[rgba(114,174,127,0.22)] bg-black/25 p-3 text-emerald-50/80">
              <FrequencyTrend
                baselineLabel={trend.baseline}
                className="h-52 w-full sm:h-64"
                eventLabel={trend.event}
                title={trend.title}
              />
            </div>
          </div>
        </section>
      ) : null}

      <section className="grid gap-5 lg:grid-cols-2">
        {page.sections.map((section, index) => {
          const isLastOdd = index === page.sections.length - 1 && page.sections.length % 2 === 1;
          return (
            <article
              key={section.title}
              className={`rounded-lg border border-border bg-surface px-6 py-6 shadow-3 transition hover:shadow-4 ${
                isLastOdd ? "lg:col-span-2 bg-surface-2 border-primary-200/50" : ""
              }`}
            >
              <h2 className="font-heading text-2xl tracking-normal text-fg">
                {section.title}
              </h2>
              <p className="mt-3 text-base leading-7 text-fg-muted">
                {section.description}
              </p>
            </article>
          );
        })}
      </section>

      {pageKey === "technology" && trend?.guideLinksHeading ? (
        <GuideLinks
          heading={trend.guideLinksHeading}
          locale={locale}
          translationKeys={technologyGuideKeys}
        />
      ) : null}

      {page.links ? (
        <section className="rounded-xl border border-[rgba(114,174,127,0.2)] bg-primary-950 px-6 py-10 shadow-[var(--shadow-inverse)] sm:px-8">
          <SectionHeading
            description={page.description}
            eyebrow={page.eyebrow}
            invert
            title={page.title}
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {page.links.map((link) => (
              <a
                key={link.href}
                className="rounded-[1.25rem] border border-white/10 bg-black/20 px-5 py-5 text-white hover:-translate-y-1 hover:border-brand-bright/40"
                href={withBasePath(link.href)}
              >
                <span className="font-heading text-xl tracking-normal">
                  {link.title}
                </span>
                <span className="mt-3 block text-sm leading-6 text-emerald-50/78">
                  {link.description}
                </span>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
