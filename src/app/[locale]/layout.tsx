import { DocumentShell } from "@/app/_document/shell";
import { documentMetadata } from "@/lib/document-metadata";
import { defaultLocale, isLocale, locales } from "@/lib/site";

export const metadata = documentMetadata;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleRootLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  return <DocumentShell locale={isLocale(locale) ? locale : defaultLocale}>{children}</DocumentShell>;
}
