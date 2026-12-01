import type { RoutePagesCopy } from "@/lib/page-copy";
import Image from "next/image";

import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { GuideLinks } from "@/components/guides/guide-links";
import { withBasePath } from "@/lib/base-path";
import { getPages } from "@/lib/pages";
import type { Locale } from "@/lib/site";
import type { GuideTranslationKey } from "@/lib/guides/types";

const howItWorksGuideKeys: readonly GuideTranslationKey[] = [
  "measuring-building-motion-after-earthquake",
  "seismic-sensor-placement",
] as const;

const howItWorksLabels: Record<
  Locale,
  {
    flowEyebrow: string;
    flowTitle: string;
    flowDescription: string;
    signalsEyebrow: string;
    signalsTitle: string;
    signalsDescription: string;
    networkEyebrow: string;
    networkTitle: string;
    networkDescription: string;
    guideLinksHeading?: string;
  }
> = {
  tr: {
    flowEyebrow: "Kurulum",
    flowTitle: "Planlanan kurulum ve olay kaydı",
    flowDescription: "Kurulum ve olay kaydı henüz pilotlarda doğrulanmalı.",
    signalsEyebrow: "Sarsıntı",
    signalsTitle: "Cihaz üzerinde algılama ve olay sonrası rapor",
    signalsDescription: "Algılama güvenilirliği ve rapor bütünlüğü henüz pilotlarda doğrulanmalı.",
    networkEyebrow: "Birlikte kullanım",
    networkTitle: "Çoklu cihaz korelasyonu",
    networkDescription: "Cihazların birbirini doğrulaması bir tasarım hedefidir; yanlış alarmlara etkisi henüz gösterilmedi.",
    guideLinksHeading: "Sensör yerleşiminden deprem sonrası ölçüme",
  },
  en: {
    flowEyebrow: "Setup",
    flowTitle: "Planned setup and event recording",
    flowDescription: "Setup and event recording still need pilot validation.",
    signalsEyebrow: "Shaking",
    signalsTitle: "Local detection and post-event reporting",
    signalsDescription: "Detection reliability and report completeness still need pilot validation.",
    networkEyebrow: "Together",
    networkTitle: "Multi-device correlation",
    networkDescription: "Cross-device confirmation is a design target; its effect on false alarms has not yet been demonstrated.",
    guideLinksHeading: "From sensor placement to post-earthquake measurement",
  },
  es: {
    flowEyebrow: "Instalación",
    flowTitle: "Instalación y registro de eventos previstos",
    flowDescription: "La instalación y el registro de eventos aún requieren validación piloto.",
    signalsEyebrow: "Temblor",
    signalsTitle: "Detección local e informe posterior al evento",
    signalsDescription: "La fiabilidad de la detección y la integridad del informe aún requieren validación piloto.",
    networkEyebrow: "Juntos",
    networkTitle: "Correlación entre dispositivos",
    networkDescription: "La confirmación entre dispositivos es un objetivo de diseño; su efecto en las falsas alarmas aún no se ha demostrado.",
  },
  it: {
    flowEyebrow: "Installazione",
    flowTitle: "Installazione e registrazione degli eventi previste",
    flowDescription: "L'installazione e la registrazione degli eventi richiedono ancora una validazione pilota.",
    signalsEyebrow: "Scossa",
    signalsTitle: "Rilevamento locale e report dopo l'evento",
    signalsDescription: "L'affidabilità del rilevamento e la completezza del report richiedono ancora una validazione pilota.",
    networkEyebrow: "Insieme",
    networkTitle: "Correlazione tra dispositivi",
    networkDescription: "La conferma tra dispositivi è un obiettivo di progetto; il suo effetto sui falsi allarmi non è ancora dimostrato.",
  },
  id: {
    flowEyebrow: "Pemasangan",
    flowTitle: "Rencana pemasangan dan perekaman kejadian",
    flowDescription: "Pemasangan dan perekaman kejadian masih perlu divalidasi melalui pilot.",
    signalsEyebrow: "Guncangan",
    signalsTitle: "Deteksi lokal dan laporan pascakejadian",
    signalsDescription: "Keandalan deteksi dan kelengkapan laporan masih perlu divalidasi melalui pilot.",
    networkEyebrow: "Bersama",
    networkTitle: "Korelasi antarperangkat",
    networkDescription: "Konfirmasi antarperangkat adalah target desain; pengaruhnya terhadap alarm palsu belum dibuktikan.",
  },
  pt: {
    flowEyebrow: "Instalação",
    flowTitle: "Instalação e registro de eventos planejados",
    flowDescription: "A instalação e o registro de eventos ainda precisam de validação piloto.",
    signalsEyebrow: "Tremor",
    signalsTitle: "Detecção local e relatório pós-evento",
    signalsDescription: "A confiabilidade da detecção e a integridade do relatório ainda precisam de validação piloto.",
    networkEyebrow: "Juntos",
    networkTitle: "Correlação entre dispositivos",
    networkDescription: "A confirmação entre dispositivos é uma meta de projeto; seu efeito sobre falsos alarmes ainda não foi demonstrado.",
  },
};

export function HowItWorksPage({ locale, pages }: { locale: Locale; pages?: RoutePagesCopy }) {
  const labels = howItWorksLabels[locale];
  const page = pages?.howItWorks ?? getPages(locale).howItWorks;

  return (
    <main className="flex flex-1 flex-col gap-8 pb-16 pt-8 sm:gap-10 sm:pt-10" id="content">
      <PageHero
        description={page.description}
        eyebrow={page.eyebrow}
        title={page.title}
      />

      <section className="space-y-6">
        <SectionHeading
          description={labels.flowDescription}
          eyebrow={labels.flowEyebrow}
          title={labels.flowTitle}
        />
        <div className="grid gap-5 lg:grid-cols-4">
          {page.flow.map((step, index) => (
            <article
              key={step.title}
              className="rounded-lg border border-border bg-surface px-6 py-6 shadow-[0_16px_32px_rgba(5,23,12,0.06)]"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 font-heading text-sm text-fg-on-primary">
                0{index + 1}
              </span>
              <h3 className="mt-4 font-heading text-2xl tracking-normal text-fg">
                {step.title}
              </h3>
              <p className="mt-3 text-base leading-7 text-fg-muted">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[rgba(114,174,127,0.2)] bg-primary-950 px-6 py-10 shadow-[var(--shadow-inverse)] sm:px-8">
        <SectionHeading
          description={labels.signalsDescription}
          eyebrow={labels.signalsEyebrow}
          invert
          title={labels.signalsTitle}
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {page.signals.map((item) => (
            <article
              key={item.title}
              className="rounded-lg border border-white/10 bg-black/20 px-6 py-6"
            >
              <h3 className="font-heading text-2xl tracking-normal text-white">
                {item.title}
              </h3>
              <p className="mt-3 text-base leading-7 text-emerald-50/78">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(340px,0.92fr)_minmax(0,1.08fr)]">
        <div className="relative overflow-hidden rounded-xl border border-[rgba(114,174,127,0.2)] bg-primary-950 p-6 shadow-[var(--shadow-inverse)]">
          <Image
            alt={page.title}
            className="h-auto w-full object-contain"
            height={1424}
            sizes="(min-width: 1024px) 38vw, 100vw"
            src={withBasePath("/images/device/sismosmart-device-installation.webp")}
            width={1228}
          />
        </div>
        <div className="rounded-xl border border-border bg-surface px-6 py-8 shadow-3 sm:px-8">
          <SectionHeading
            description={labels.networkDescription}
            eyebrow={labels.networkEyebrow}
            title={labels.networkTitle}
          />
          <div className="mt-6 grid gap-4">
            {page.network.map((item) => (
              <article
                key={item.title}
                className="rounded-xl border border-border bg-surface-2 p-5"
              >
                <h3 className="font-heading text-xl text-fg">
                  {item.title}
                </h3>
                <p className="mt-3 text-base leading-7 text-fg-muted">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {labels.guideLinksHeading ? (
        <GuideLinks
          heading={labels.guideLinksHeading}
          locale={locale}
          translationKeys={howItWorksGuideKeys}
        />
      ) : null}

    </main>
  );
}
