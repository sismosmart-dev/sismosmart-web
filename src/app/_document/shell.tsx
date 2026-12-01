import { IBM_Plex_Sans, Sora } from "next/font/google";
import "@/app/globals.css";

import { THEME_PREPAINT_SCRIPT } from "@/components/theme-toggle";
import { withBasePath } from "@/lib/base-path";
import type { Locale } from "@/lib/site";

const headingFont = Sora({
  variable: "--font-heading",
  subsets: ["latin", "latin-ext"],
});

const bodyFont = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

export function DocumentShell({ children, locale }: Readonly<{ children: React.ReactNode; locale: Locale }>) {
  return (
    <html
      suppressHydrationWarning
      lang={locale}
      className={`${headingFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <head>
        <link rel="describedby" href={withBasePath("/llms.txt")} />
        <script dangerouslySetInnerHTML={{ __html: THEME_PREPAINT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
