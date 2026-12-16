"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

import { withBasePath } from "@/lib/base-path";
import { suggestedLocale } from "@/lib/browser-language";
import { localeLabels, type Locale } from "@/lib/site";

const preferenceKey = "sismosmart-language-preference";
const changedEvent = "sismosmart-language-preference-changed";

type SuggestedLocale = Exclude<Locale, "en">;

const messages: Record<
  SuggestedLocale,
  { question: string; switchTo: string; dismiss: string }
> = {
  tr: {
    question: "SismoSmart'ı Türkçe görüntülemek ister misiniz?",
    switchTo: "Türkçe görüntüle",
    dismiss: "İngilizce devam et",
  },
  es: {
    question: "¿Prefieres ver SismoSmart en español?",
    switchTo: "Ver en español",
    dismiss: "Continuar en inglés",
  },
  id: {
    question: "Ingin melihat SismoSmart dalam Bahasa Indonesia?",
    switchTo: "Lihat dalam Bahasa Indonesia",
    dismiss: "Lanjutkan dalam bahasa Inggris",
  },
  pt: {
    question: "Prefere ver o SismoSmart em português?",
    switchTo: "Ver em português",
    dismiss: "Continuar em inglês",
  },
  it: {
    question: "Preferisci vedere SismoSmart in italiano?",
    switchTo: "Visualizza in italiano",
    dismiss: "Continua in inglese",
  },
};

function readPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    // Privacy mode can disable storage. All language links still work.
    return null;
  }
}

function rememberPreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Language switching never depends on storage.
  }
  window.dispatchEvent(new Event(changedEvent));
}

function subscribeToPreferences(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changedEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changedEvent, onChange);
  };
}

function serverSuggestion(): SuggestedLocale | null {
  // SSR and initial hydration must render the same content.
  return null;
}

export function LanguageSuggestion({ currentLocale }: { currentLocale: Locale }) {
  const getSuggestion = useCallback((): SuggestedLocale | null => {
    const path = window.location.pathname.replace(/\/$/, "");
    if (currentLocale !== "en" || path !== withBasePath("/en")) {
      return null;
    }

    const languages = navigator.languages?.length
      ? Array.from(navigator.languages)
      : [navigator.language];
    const match = suggestedLocale(
      currentLocale,
      readPreference(preferenceKey),
      languages,
    );
    return match && match !== "en" ? match : null;
  }, [currentLocale]);
  const suggested = useSyncExternalStore(
    subscribeToPreferences,
    getSuggestion,
    serverSuggestion,
  );

  useEffect(() => {
    // Capture explicit choices from the existing desktop/mobile language links,
    // including keyboard-activated anchors. Do not redirect indexed pages.
    function rememberLanguage(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const entry = target.closest<HTMLAnchorElement>("a[data-locale-switch]");
      const choice = entry?.getAttribute("data-locale-switch");
      if (choice) rememberPreference(preferenceKey, choice);
    }
    document.addEventListener("click", rememberLanguage);
    return () => document.removeEventListener("click", rememberLanguage);
  }, []);

  if (!suggested) return null;

  const text = messages[suggested];
  const target = withBasePath(`/${suggested}`);

  return (
    <aside
      aria-label={`Language suggestion: ${localeLabels[suggested]}`}
      className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-surface-2 px-4 py-3 text-sm text-fg shadow-sm sm:flex-row sm:items-center sm:justify-between"
      data-language-suggestion={suggested}
    >
      <p lang={suggested} className="leading-6">
        {text.question}
      </p>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <a
          className="inline-flex min-h-11 items-center rounded-full bg-primary-600 px-4 py-2 font-semibold text-fg-on-primary hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
          href={target}
          hrefLang={suggested}
          lang={suggested}
          onClick={() => rememberPreference(preferenceKey, suggested)}
        >
          {text.switchTo}
        </a>
        <button
          className="min-h-11 rounded-full border border-border px-4 py-2 text-fg-muted hover:border-primary-400 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
          lang={suggested}
          onClick={() => rememberPreference(preferenceKey, "en")}
          type="button"
        >
          {text.dismiss}
        </button>
      </div>
    </aside>
  );
}
