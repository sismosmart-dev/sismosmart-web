import { DocumentShell } from "@/app/_document/shell";
import NotFoundContent from "@/components/not-found-content";
import { documentMetadata } from "@/lib/document-metadata";
import { defaultLocale } from "@/lib/site";

export const metadata = { ...documentMetadata, robots: { index: false, follow: false } };

export default function GlobalNotFound() {
  return <DocumentShell locale={defaultLocale}><NotFoundContent /></DocumentShell>;
}
