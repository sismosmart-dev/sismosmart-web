import { DocumentShell } from "@/app/_document/shell";
import { documentMetadata } from "@/lib/document-metadata";
import { defaultLocale } from "@/lib/site";

export const metadata = documentMetadata;

export default function DefaultLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <DocumentShell locale={defaultLocale}>{children}</DocumentShell>;
}
