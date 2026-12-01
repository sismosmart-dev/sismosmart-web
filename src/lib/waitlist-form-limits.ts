// Existing waitlist contract, including required pilot-specific constraints.
export const waitlistFormLimits = {
  email: { max: 320 },
  text: { min: 1, max: 500 },
  message: { min: 1, max: 3000 },
  interest: { max: 120 },
  buildings: { min: 0, pilotMin: 1, max: 100000 },
} as const;
