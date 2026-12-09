import { z } from "zod";
import { researchRequestSchema } from "@/lib/research/questions";
import { waitlistFormLimits } from "@/lib/waitlist-form-limits";
import { contactFormLimits } from "@/lib/contact-form-limits";
import {
  maxFormBodyBytes,
  maxRequestsPerWindow,
  pilotPathPattern,
  pilotRequiredTextFields,
  rateLimitWindowMs,
  requestBodyTimeoutMs,
} from "@/app/api/_lib/validation";
import { locales, siteConfig } from "@/lib/site";

const consentSchema = {
  description:
    "Explicit consent. JSON clients should send true; native form values 'true' and 'on' are also accepted.",
  oneOf: [
    { const: true, type: "boolean" },
    { enum: ["true", "on"], type: "string" },
  ],
} as const;

const commonFormProperties = {
  consent: consentSchema,
  locale: { $ref: "#/components/schemas/Locale" },
  path: { maxLength: 300, type: "string" },
  source: { maxLength: 100, type: "string" },
  utm_campaign: { maxLength: 200, type: "string" },
  utm_content: { maxLength: 200, type: "string" },
  utm_medium: { maxLength: 200, type: "string" },
  utm_source: { maxLength: 200, type: "string" },
  utm_term: { maxLength: 200, type: "string" },
  website: {
    description:
      "Honeypot field. Human clients should omit this field or send an empty string.",
    maxLength: 500,
    type: "string",
  },
} as const;

function jsonResponse(description: string, schemaRef: string) {
  return {
    content: {
      "application/json": {
        schema: { $ref: schemaRef },
      },
    },
    description,
  };
}

function statusOperation(target: "contact" | "waitlist") {
  return {
    description:
      "Reports whether the server-side forwarding destination for this form is configured. No private destination data is returned.",
    operationId: `get${target === "contact" ? "Contact" : "Waitlist"}FormStatus`,
    responses: {
      "200": jsonResponse(
        "The form forwarding destination is configured.",
        "#/components/schemas/FormStatus",
      ),
      "503": jsonResponse(
        "The form forwarding destination is unavailable.",
        "#/components/schemas/FormStatus",
      ),
    },
    summary: `${target === "contact" ? "Contact" : "Waitlist"} form status`,
    tags: ["Forms"],
  };
}

function submissionOperation(
  target: "contact" | "waitlist",
  schemaRef: string,
) {
  const label = target === "contact" ? "contact message" : "waitlist application";

  return {
    description: `Validates and forwards a public ${label}. Request bodies are limited to ${maxFormBodyBytes} bytes and a ${requestBodyTimeoutMs / 1_000}-second read deadline. The current process allows ${maxRequestsPerWindow} requests per client during each ${rateLimitWindowMs / 60_000}-minute window.`,
    operationId: `submit${target === "contact" ? "Contact" : "Waitlist"}Form`,
    requestBody: {
      content: {
        "application/json": {
          schema: { $ref: schemaRef },
        },
      },
      required: true,
    },
    responses: {
      "200": jsonResponse(
        "The submission was accepted. Honeypot submissions also receive this neutral response.",
        "#/components/schemas/SuccessResponse",
      ),
      "400": jsonResponse(
        "The request body is invalid JSON or fails validation.",
        "#/components/schemas/ErrorResponse",
      ),
      "408": jsonResponse(
        "The request body was not received before the read deadline.",
        "#/components/schemas/ErrorResponse",
      ),
      "413": jsonResponse(
        "The request body exceeds the public payload limit.",
        "#/components/schemas/ErrorResponse",
      ),
      "429": jsonResponse(
        "The client exceeded the current per-process request budget.",
        "#/components/schemas/ErrorResponse",
      ),
      "502": jsonResponse(
        "The public submission could not be delivered to the configured destination.",
        "#/components/schemas/ErrorResponse",
      ),
      "503": jsonResponse(
        "The form forwarding destination is not configured.",
        "#/components/schemas/ErrorResponse",
      ),
    },
    summary: `Submit a ${label}`,
    tags: ["Forms"],
  };
}

export const openApiDocument = {
  components: {
    schemas: {
      ResearchRequest: {
        ...z.toJSONSchema(researchRequestSchema, { io: "input" }),
        description: "Türkiye adult residential research only. Voluntary first participation, active notice version and distinct multiselect values required. None, unknown and decline must be selected alone. q5Text/q11Text must be nonempty only when the corresponding answer is text. Reuse the same submission ID and payload for a retry. Do not submit synthetic, automated or duplicate responses.",
      },
      ResearchError: {
        type: "object",
        additionalProperties: false,
        required: ["ok", "code"],
        properties: { ok: { const: false }, code: { type: "string", enum: ["RESEARCH_CLOSED","ORIGIN_FORBIDDEN","JSON_REQUIRED","RATE_LIMITED","INVALID_JSON","PAYLOAD_TOO_LARGE","REQUEST_BODY_TIMEOUT","VALIDATION_FAILED","NOTICE_CHANGED","RESEARCH_UNAVAILABLE","SUBMISSION_CONFLICT"] } },
      },
      ContactRequest: {
        properties: {
          ...commonFormProperties,
          email: { format: "email", maxLength: contactFormLimits.email.max, type: "string" },
          message: { maxLength: contactFormLimits.message.max, minLength: contactFormLimits.message.min, type: "string" },
          name: { maxLength: contactFormLimits.name.max, minLength: contactFormLimits.name.min, type: "string" },
          subject: { maxLength: contactFormLimits.subject.max, minLength: contactFormLimits.subject.min, type: "string" },
        },
        required: ["consent", "email", "message", "name", "subject"],
        type: "object",
      },
      ErrorResponse: {
        additionalProperties: false,
        properties: {
          code: {
            enum: [
              "INVALID_JSON",
              "REQUEST_BODY_TIMEOUT",
              "PAYLOAD_TOO_LARGE",
              "RATE_LIMITED",
              "VALIDATION_FAILED",
              "FORM_ENDPOINT_MISSING",
              "FORM_FORWARD_FAILED",
            ],
            type: "string",
          },
          ok: { const: false, type: "boolean" },
        },
        required: ["code", "ok"],
        type: "object",
      },
      FormStatus: {
        additionalProperties: false,
        properties: {
          configured: { type: "boolean" },
          ok: { type: "boolean" },
          target: { enum: ["contact", "waitlist"], type: "string" },
        },
        required: ["configured", "ok", "target"],
        type: "object",
      },
      Locale: {
        enum: [...locales],
        type: "string",
      },
      SuccessResponse: {
        additionalProperties: false,
        properties: {
          ok: { const: true, type: "boolean" },
        },
        required: ["ok"],
        type: "object",
      },
      WaitlistRequest: {
        properties: {
          ...commonFormProperties,
          building_type: { maxLength: waitlistFormLimits.text.max, type: "string" },
          country: { maxLength: waitlistFormLimits.text.max, type: "string" },
          email: { format: "email", maxLength: waitlistFormLimits.email.max, type: "string" },
          interest_type: { maxLength: waitlistFormLimits.interest.max, type: "string" },
          message: { maxLength: waitlistFormLimits.message.max, type: "string" },
          name: { maxLength: waitlistFormLimits.text.max, type: "string" },
          number_of_buildings: {
            oneOf: [
              { maximum: waitlistFormLimits.buildings.max, minimum: waitlistFormLimits.buildings.min, type: "integer" },
              { pattern: "^0*(?:[0-9]{1,5}|100000)$", type: "string" },
              { const: "", type: "string" },
              { type: "null" },
            ],
          },
          organization: { maxLength: waitlistFormLimits.text.max, type: "string" },
          role: { maxLength: waitlistFormLimits.text.max, type: "string" },
        },
        required: ["consent", "email"],
        description: "Email and consent suffice for newsletter subscriptions. Pilot applications (source pilot-program or path ending in /pilot-program) require all pilot fields and a positive building count. Text is trimmed before validation.",
        if: {
          anyOf: [
            { required: ["source"], properties: { source: { const: "pilot-program" } } },
            { required: ["path"], properties: { path: { pattern: pilotPathPattern } } },
          ],
        },
        then: {
          required: [...pilotRequiredTextFields, "number_of_buildings"],
          properties: {
            ...Object.fromEntries(pilotRequiredTextFields.map((field) => [field, { pattern: "\\S" }])),
            number_of_buildings: {
              oneOf: [
                { maximum: waitlistFormLimits.buildings.max, minimum: waitlistFormLimits.buildings.pilotMin, type: "integer" },
                { pattern: "^0*(?:[1-9][0-9]{0,4}|100000)$", type: "string" },
              ],
            },
          },
        },
        type: "object",
      },
    },
  },
  info: {
    description:
      "Public status and submission contract for SismoSmart website forms. The contract intentionally omits private forwarding and infrastructure details.",
    title: "SismoSmart public form API",
    version: "1.0.0",
  },
  jsonSchemaDialect: "https://json-schema.org/draft/2020-12/schema",
  openapi: "3.1.0",
  paths: {
    "/api/contact": {
      get: statusOperation("contact"),
      post: submissionOperation("contact", "#/components/schemas/ContactRequest"),
    },
    "/api/research": {
      post: {
        operationId: "submitResidentialResearch",
        summary: "Submit residential research responses while the study is open",
        description: "The research page supplies the current notice version. Requests are limited to 16 KiB and a four-second body deadline. Success means durable insertion or an identical retry; closed or unconfigured research rejects submissions. This is not a contact, marketing or pilot form.",
        tags: ["Forms"],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ResearchRequest" } } } },
        responses: {
          "200": jsonResponse("Stored or identical replay.", "#/components/schemas/SuccessResponse"),
          "400": jsonResponse("Invalid body or answers.", "#/components/schemas/ResearchError"),
          "403": jsonResponse("Foreign origin.", "#/components/schemas/ResearchError"),
          "408": jsonResponse("Body read deadline.", "#/components/schemas/ResearchError"),
          "409": jsonResponse("Changed notice or conflicting submission.", "#/components/schemas/ResearchError"),
          "413": jsonResponse("Oversized body.", "#/components/schemas/ResearchError"),
          "415": jsonResponse("JSON required.", "#/components/schemas/ResearchError"),
          "429": jsonResponse("Per-process abuse guard.", "#/components/schemas/ResearchError"),
          "503": jsonResponse("Study closed or storage unavailable.", "#/components/schemas/ResearchError"),
        },
      },
    },
    "/api/waitlist": {
      get: statusOperation("waitlist"),
      post: submissionOperation("waitlist", "#/components/schemas/WaitlistRequest"),
    },
  },
  servers: [{ url: siteConfig.url }],
  tags: [
    {
      description: "Public website form status and submission endpoints.",
      name: "Forms",
    },
  ],
} as const;
