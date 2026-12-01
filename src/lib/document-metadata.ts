import type { Metadata } from "next";
import { assetPaths } from "@/lib/asset-paths";
import { withBasePath } from "@/lib/base-path";
import { siteConfig } from "@/lib/site";

export const documentMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  referrer: "strict-origin-when-cross-origin",
  icons: {
    icon: withBasePath("/logo-symbol.svg"),
    shortcut: withBasePath("/logo-symbol.svg"),
    apple: assetPaths.appleTouchIcon,
  },
  manifest: withBasePath("/site.webmanifest"),
  openGraph: {
    siteName: siteConfig.name,
  },
  twitter: {
    site: "@sismosmart",
    creator: "@sismosmart",
  },
};
