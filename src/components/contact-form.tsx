import { FormFallback } from "@/components/form-fallback";
import { JsonFormScript } from "@/components/json-form-script";
import { Button } from "@/components/ui/button";
import {
  ConsentCheckbox,
  Field,
  FormStatus,
  TextArea,
  TextInput,
} from "@/components/ui/field";
import { contactFormLimits } from "@/lib/contact-form-limits";
import { withBasePath } from "@/lib/base-path";
import type { ContactFormCopy } from "@/lib/page-copy";
import type { Locale } from "@/lib/site";

type ContactFormProps = {
  copy: ContactFormCopy;
  locale: Locale;
};

const lengthCopy = {
  en: { range: "Enter {min}–{max} characters.", max: "Up to {max} characters." },
  tr: { range: "{min}–{max} karakter girin.", max: "En fazla {max} karakter." },
  es: { range: "Introduce entre {min} y {max} caracteres.", max: "Hasta {max} caracteres." },
  id: { range: "Masukkan {min}–{max} karakter.", max: "Maksimal {max} karakter." },
  pt: { range: "Introduza entre {min} e {max} caracteres.", max: "Até {max} caracteres." },
  it: { range: "Inserisci da {min} a {max} caratteri.", max: "Fino a {max} caratteri." },
} satisfies Record<Locale, { range: string; max: string }>;

function lengthHint(locale: Locale, limits: { min?: number; max: number }) {
  return (limits.min === undefined ? lengthCopy[locale].max : lengthCopy[locale].range)
    .replace("{min}", String(limits.min))
    .replace("{max}", String(limits.max));
}

export function ContactForm({ copy, locale }: ContactFormProps) {
  const endpoint = withBasePath("/api/contact");
  function lengthProps(name: keyof typeof contactFormLimits) {
    const limits = contactFormLimits[name];
    return {
      "aria-describedby": "contact-" + name + "-length",
      "data-contact-length-message": lengthHint(locale, limits),
      minLength: "min" in limits ? limits.min : undefined,
      maxLength: limits.max,
    };
  }

  return (
    <>
      <form
        method="post"
        className="space-y-4"
        data-analytics-form="contact"
        action={endpoint}
        data-endpoint={endpoint}
        data-error={copy.errorMessage}
        data-json-form=""
        data-loading={copy.loadingLabel}
        data-missing-endpoint={copy.missingEndpointMessage}
        data-rate-limited={copy.rateLimitedMessage}
        data-success={copy.successMessage}
      >
        <FormFallback locale={locale} />
        <input name="locale" type="hidden" value={locale} />
        <input name="source" type="hidden" value="contact-page" />
        <label className="sr-only" aria-hidden="true">
          Website
          <input
            autoComplete="off"
            className="hidden"
            name="website"
            tabIndex={-1}
            type="text"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <Field label={copy.nameLabel}>
              <TextInput autoComplete="name" name="name" required type="text" {...lengthProps("name")} />
            </Field>
            <p className="mt-1 text-xs text-fg-muted" id="contact-name-length">{lengthHint(locale, contactFormLimits.name)}</p>
          </div>
          <div className="min-w-0">
            <Field label={copy.emailLabel}>
              <TextInput autoComplete="email" name="email" required type="email" {...lengthProps("email")} />
            </Field>
            <p className="mt-1 text-xs text-fg-muted" id="contact-email-length">{lengthHint(locale, contactFormLimits.email)}</p>
          </div>
        </div>

        <div>
          <Field label={copy.subjectLabel}>
            <TextInput name="subject" required type="text" {...lengthProps("subject")} />
          </Field>
          <p className="mt-1 text-xs text-fg-muted" id="contact-subject-length">{lengthHint(locale, contactFormLimits.subject)}</p>
        </div>

        <div>
          <Field label={copy.messageLabel}>
            <TextArea name="message" required {...lengthProps("message")} />
          </Field>
          <p className="mt-1 text-xs text-fg-muted" id="contact-message-length">{lengthHint(locale, contactFormLimits.message)}</p>
        </div>

        <ConsentCheckbox label={copy.consentLabel} />

        <FormStatus />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-fg-subtle">{copy.note}</p>
          <Button data-idle-label={copy.buttonLabel} disabled type="submit">
            {copy.buttonLabel}
          </Button>
        </div>
      </form>
      <JsonFormScript />
    </>
  );
}
