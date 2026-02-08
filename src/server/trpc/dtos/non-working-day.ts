import { z } from "zod";

export const addPublicHolidayInput = z.object({
  name: z.string().min(1, "Holiday name is required"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
});

export const deletePublicHolidayInput = z.object({
  id: z.string().min(1, "ID is required"),
});

export const requestLeaveInput = z.object({
  type: z.enum(["approved_leave", "sick_leave"]),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be in YYYY-MM-DD format"),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be in YYYY-MM-DD format"),
  reason: z.string().min(1, "Reason is required"),
});

export const approveRejectLeaveInput = z.object({
  id: z.string().min(1, "ID is required"),
});

export const listPublicHolidaysInput = z.object({
  year: z.number().int().min(2000).max(2100).optional(),
});

export type AddPublicHolidayInput = z.infer<typeof addPublicHolidayInput>;
export type DeletePublicHolidayInput = z.infer<typeof deletePublicHolidayInput>;
export type RequestLeaveInput = z.infer<typeof requestLeaveInput>;
export type ApproveRejectLeaveInput = z.infer<typeof approveRejectLeaveInput>;
export type ListPublicHolidaysInput = z.infer<typeof listPublicHolidaysInput>;
