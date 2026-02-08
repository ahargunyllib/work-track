import { z } from "zod";

export const createCompanyInput = z.object({
  name: z.string().min(2, "Company name must be at least 2 characters"),
  country: z.string().min(2, "Country is required"),
  timezone: z.string().min(1, "Timezone is required"),
  workStartTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Invalid time format (HH:MM)"),
  workEndTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format (HH:MM)"),
  gracePeriodMinutes: z
    .number()
    .int()
    .min(0, "Grace period cannot be negative")
    .max(60, "Grace period cannot exceed 60 minutes"),
  latePenaltyRate: z
    .number()
    .min(0, "Late penalty rate cannot be negative")
    .max(100, "Late penalty rate cannot exceed 100%"),
});

export const joinByCodeInput = z.object({
  code: z
    .string()
    .min(6, "Company code must be at least 6 characters")
    .max(10, "Company code cannot exceed 10 characters")
    .regex(/^[A-Z0-9]+$/, "Company code must be alphanumeric uppercase"),
});

export type CreateCompanyInput = z.infer<typeof createCompanyInput>;
export type JoinByCodeInput = z.infer<typeof joinByCodeInput>;
