// Keep browser constraints, the API schema and public contract in sync.
export const contactFormLimits = {
  name: { min: 2, max: 160 },
  email: { max: 320 },
  subject: { min: 2, max: 180 },
  message: { min: 10, max: 3000 },
} as const;
