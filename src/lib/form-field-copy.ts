import type { Locale } from "@/lib/site";

const lengthCopy = {
  en: { range: "Enter {min}–{max} characters.", max: "Up to {max} characters." },
  tr: { range: "{min}–{max} karakter girin.", max: "En fazla {max} karakter." },
  es: { range: "Introduce entre {min} y {max} caracteres.", max: "Hasta {max} caracteres." },
  id: { range: "Masukkan {min}–{max} karakter.", max: "Maksimal {max} karakter." },
  pt: { range: "Introduza entre {min} e {max} caracteres.", max: "Até {max} caracteres." },
  it: { range: "Inserisci da {min} a {max} caratteri.", max: "Fino a {max} caratteri." },
} satisfies Record<Locale, { range: string; max: string }>;

export function lengthHint(locale: Locale, limits: { min?: number; max: number }) {
  return (limits.min === undefined ? lengthCopy[locale].max : lengthCopy[locale].range)
    .replace("{min}", String(limits.min))
    .replace("{max}", String(limits.max));
}

const buildingCountCopy = {
  en: "Enter a whole number from {min} to {max}.",
  tr: "{min}–{max} arasında bir tam sayı girin.",
  es: "Introduce un número entero entre {min} y {max}.",
  id: "Masukkan bilangan bulat dari {min} hingga {max}.",
  pt: "Introduza um número inteiro entre {min} e {max}.",
  it: "Inserisci un numero intero da {min} a {max}.",
} satisfies Record<Locale, string>;

export function buildingCountHint(locale: Locale, limits: { min: number; max: number }) {
  const format = new Intl.NumberFormat(locale);
  return buildingCountCopy[locale].replace("{min}", format.format(limits.min)).replace("{max}", format.format(limits.max));
}
