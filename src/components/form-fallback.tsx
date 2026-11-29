import { siteConfig, type Locale } from "@/lib/site";

const messages: Record<Locale, string> = {
  en: "This form requires JavaScript. You can also contact us by email:",
  tr: "Bu form JavaScript gerektirir. Bize e-posta ile de ulaşabilirsiniz:",
  es: "Este formulario requiere JavaScript. También puedes contactarnos por correo electrónico:",
  id: "Formulir ini memerlukan JavaScript. Anda juga dapat menghubungi kami melalui email:",
  pt: "Este formulário requer JavaScript. Você também pode entrar em contato por e-mail:",
  it: "Questo modulo richiede JavaScript. Puoi contattarci anche via email:",
};

export function FormFallback({ locale }: { locale: Locale }) {
  return (
    <p className="text-sm leading-6 text-fg-muted" data-form-fallback="">
      {messages[locale]}{" "}
      <a className="underline" href={`mailto:${siteConfig.email}`}>
        {siteConfig.email}
      </a>
    </p>
  );
}
