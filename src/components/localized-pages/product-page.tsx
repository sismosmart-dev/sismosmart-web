import type { RoutePagesCopy } from "@/lib/page-copy";
import Image from "next/image";

import { PageHero } from "@/components/page-hero";
import { ProductVisual } from "@/components/product-visual";
import { SectionHeading } from "@/components/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { GuideLinks } from "@/components/guides/guide-links";
import { withBasePath } from "@/lib/base-path";
import { getPages } from "@/lib/pages";
import { productLabels } from "@/lib/page-content/product-labels";
import { getLocalizedHref, type Locale } from "@/lib/site";
import type { GuideTranslationKey } from "@/lib/guides/types";

const productGuideKeys: readonly GuideTranslationKey[] = [
  "building-seismic-monitoring-device",
  "earthquake-app-vs-fixed-sensor",
  "seismic-sensor-placement",
  "mems-accelerometers-seismic-monitoring",
] as const;

export function ProductPage({ locale, pages }: { locale: Locale; pages?: RoutePagesCopy }) {
  const labels = productLabels[locale];
  const page = pages?.product ?? getPages(locale).product;

  return (
    <main className="flex flex-1 flex-col gap-8 pb-16 pt-8 sm:gap-10 sm:pt-10" id="content">
      <PageHero
        actions={
          <ButtonLink data-journey-stage={page.ctaHref === "/pilot-program" ? "product_hero_to_pilot" : undefined} href={getLocalizedHref(locale, page.ctaHref)} size="lg">
            {page.ctaLabel}
          </ButtonLink>
        }
        aside={
          <ProductVisual
            altText={page.imageAlt}
            bullets={page.specs.map((item) => `${item.label}: ${item.value}`)}
            compact
            description={page.deviceDescription}
            eyebrow={page.eyebrow}
            meterBottomLabel={page.meterBottomLabel}
            meterBottomValue={page.meterBottomValue}
            meterTopLabel={page.meterTopLabel}
            meterTopValue={page.meterTopValue}
            priority
            title={page.title}
          />
        }
        description={page.description}
        eyebrow={page.eyebrow}
        title={page.title}
      />

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {page.specs.map((spec) => (
          <article
            key={spec.label}
            className="rounded-lg border border-border bg-surface px-6 py-6 shadow-3"
          >
            <p className="text-sm text-fg-subtle">{spec.label}</p>
            <p className="mt-3 font-heading text-2xl tracking-normal text-fg">
              {spec.value}
            </p>
          </article>
        ))}
      </section>

      <section className="space-y-6">
        <SectionHeading
          description={labels.useCasesDescription}
          eyebrow={labels.useCasesEyebrow}
          title={labels.useCasesTitle}
        />
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
          {page.useCases.map((item) => (
            <article
              key={item.title}
              className="rounded-lg border border-border bg-[var(--surface-2)] px-6 py-6 shadow-2"
            >
              <h3 className="font-heading text-2xl tracking-normal text-fg">
                {item.title}
              </h3>
              <p className="mt-3 text-base leading-7 text-fg-muted">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(340px,1.05fr)]">
        <div className="rounded-xl border border-border bg-surface px-6 py-8 shadow-3 sm:px-8">
          <SectionHeading
            description={labels.overviewDescription}
            eyebrow={page.eyebrow}
            title={labels.overviewTitle}
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              labels.measuresTitle,
              labels.installationTitle,
              labels.cloudTitle,
              labels.pilotTitle,
            ].map((title, index) => (
              <article key={title} className="rounded-xl border border-border bg-surface-2 p-5">
                <span className="text-sm font-semibold text-brand">0{index + 1}</span>
                <h3 className="mt-2 font-heading text-xl text-fg">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-fg-muted">
                  {labels.detailDescriptions[index]}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-[rgba(114,174,127,0.2)] bg-primary-950 p-6 shadow-[var(--shadow-inverse)]">
          <Image
            alt={page.imageAlt}
            className="h-auto w-full object-contain"
            height={1309}
            sizes="(min-width: 1024px) 42vw, 100vw"
            src={withBasePath("/images/device/sismosmart-device-low-profile.webp")}
            width={2400}
          />
        </div>
      </section>

      <section className="rounded-xl border border-amber/40 bg-surface-2 px-6 py-8 shadow-3 sm:px-8">
        <h2 className="font-heading text-2xl text-fg">{labels.doesNotClaimTitle}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {labels.nonClaims.map((claim) => (
            <p key={claim} className="rounded-xl border border-amber/30 bg-surface p-5 text-sm leading-6 text-fg-muted">
              {claim}
            </p>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface px-6 py-10 shadow-3 sm:px-8">
        <SectionHeading
          description={page.comparisonDescription}
          eyebrow={page.eyebrow}
          title={page.comparisonTitle}
        />

        <div
          aria-label={page.comparisonTitle}
          className="mt-8 overflow-x-auto"
          role="region"
          tabIndex={0}
        >
          <table aria-label={page.comparisonTitle} className="min-w-full border-separate border-spacing-y-3 text-left">
            <thead>
              <tr className="text-sm uppercase tracking-normal text-fg-subtle">
                <th scope="col" className="px-4 py-2">{labels.category}</th>
                <th scope="col" className="px-4 py-2 text-primary-600">SismoSmart</th>
                <th scope="col" className="px-4 py-2">{labels.traditional}</th>
                <th scope="col" className="px-4 py-2">{labels.mobile}</th>
              </tr>
            </thead>
            <tbody>
              {page.comparisonRows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="rounded-l-2xl border border-r-0 border-border bg-[var(--surface-2)] px-4 py-4 text-left font-semibold text-fg">
                    {row.label}
                  </th>
                  <td className="border-y border-primary-300/60 bg-[color-mix(in_srgb,var(--primary-500)_12%,var(--surface))] px-4 py-4 font-medium text-fg">
                    {row.sismosmart}
                  </td>
                  <td className="border border-r-0 border-border bg-surface px-4 py-4 text-fg-muted">
                    {row.traditional}
                  </td>
                  <td className="rounded-r-2xl border border-border bg-surface px-4 py-4 text-fg-muted">
                    {row.mobile}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-[rgba(114,174,127,0.2)] bg-primary-950 px-6 py-10 shadow-[var(--shadow-inverse)] sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <SectionHeading
            description={labels.ctaDescription}
            eyebrow={page.eyebrow}
            invert
            title={labels.ctaTitle}
          />
          <ButtonLink
            data-journey-stage={page.ctaHref === "/pilot-program" ? "product_end_to_pilot" : undefined}
            href={getLocalizedHref(locale, page.ctaHref)}
            size="lg"
            variant="signal"
          >
            {page.ctaLabel}
          </ButtonLink>
        </div>
      </section>

      {labels.guideLinksHeading ? (
        <GuideLinks
          heading={labels.guideLinksHeading}
          locale={locale}
          translationKeys={productGuideKeys}
        />
      ) : null}
    </main>
  );
}
