import { z } from "zod";

const locationSchema = z
  .object({
    lat: z.number(),
    lng: z.number(),
  })
  .nullable();

export const checkInInput = z.object({
  location: locationSchema,
  deviceInfo: z.string().min(1, "Device info is required"),
});

export const checkOutInput = z.object({
  location: locationSchema,
  deviceInfo: z.string().min(1, "Device info is required"),
});

export const getAttendanceInput = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be in YYYY-MM format"),
});

export const getEmployeeAttendanceInput = z.object({
  employeeProfileId: z.string().min(1, "Employee ID is required"),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be in YYYY-MM format"),
});

export const getCompanyOverviewInput = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
});

export const getAnalyticsInput = z.object({
  months: z.number().int().min(1).max(24).default(6),
});

export const getEmployeeAnalyticsInput = z.object({
  employeeProfileId: z.string().min(1, "Employee ID is required"),
  months: z.number().int().min(1).max(24).default(6),
});

export type CheckInInput = z.infer<typeof checkInInput>;
export type CheckOutInput = z.infer<typeof checkOutInput>;
export type GetAttendanceInput = z.infer<typeof getAttendanceInput>;
export type GetEmployeeAttendanceInput = z.infer<
  typeof getEmployeeAttendanceInput
>;
export type GetCompanyOverviewInput = z.infer<typeof getCompanyOverviewInput>;
export type GetAnalyticsInput = z.infer<typeof getAnalyticsInput>;
export type GetEmployeeAnalyticsInput = z.infer<
  typeof getEmployeeAnalyticsInput
>;
