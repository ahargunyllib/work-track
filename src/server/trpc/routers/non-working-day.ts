import { TRPCError } from "@trpc/server";
import { and, eq, gte, lte } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, schema } from "../../db";
import {
  addPublicHolidayInput,
  approveRejectLeaveInput,
  deletePublicHolidayInput,
  listPublicHolidaysInput,
  requestLeaveInput,
} from "../dtos/non-working-day";
import { createTRPCRouter, protectedProcedure } from "../init";

// --- Helpers ---

async function getManagerWithCompany(userId: string) {
  const [managerProfile] = await db
    .select()
    .from(schema.managerProfileTable)
    .where(eq(schema.managerProfileTable.userId, userId))
    .limit(1);

  if (!managerProfile?.companyId) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "You must belong to a company to perform this action.",
    });
  }

  const [company] = await db
    .select()
    .from(schema.companyTable)
    .where(eq(schema.companyTable.id, managerProfile.companyId))
    .limit(1);

  if (!company) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Company not found.",
    });
  }

  return { managerProfile, company };
}

async function getEmployeeWithCompany(userId: string) {
  const [employeeProfile] = await db
    .select()
    .from(schema.employeeProfileTable)
    .where(eq(schema.employeeProfileTable.userId, userId))
    .limit(1);

  if (!employeeProfile) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Employee profile not found.",
    });
  }

  const [company] = await db
    .select()
    .from(schema.companyTable)
    .where(eq(schema.companyTable.id, employeeProfile.companyId))
    .limit(1);

  if (!company) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Company not found.",
    });
  }

  return { employeeProfile, company };
}

// --- Router ---

export const nonWorkingDayRouter = createTRPCRouter({
  // Manager: Add a public holiday for the company
  addPublicHoliday: protectedProcedure
    .input(addPublicHolidayInput)
    .mutation(async ({ ctx, input }) => {
      const { company } = await getManagerWithCompany(ctx.user.id);

      // Check for duplicate holiday on the same date
      const [existing] = await db
        .select({ id: schema.nonWorkingDayTable.id })
        .from(schema.nonWorkingDayTable)
        .where(
          and(
            eq(schema.nonWorkingDayTable.companyId, company.id),
            eq(schema.nonWorkingDayTable.type, "public_holiday"),
            eq(schema.nonWorkingDayTable.startDate, input.date)
          )
        )
        .limit(1);

      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "A holiday already exists on this date.",
        });
      }

      const id = randomUUID();
      await db.insert(schema.nonWorkingDayTable).values({
        id,
        companyId: company.id,
        type: "public_holiday",
        startDate: input.date,
        endDate: input.date,
        reason: input.name,
        status: "approved",
      });

      return { id, name: input.name, date: input.date };
    }),

  // Manager: Delete a public holiday
  deletePublicHoliday: protectedProcedure
    .input(deletePublicHolidayInput)
    .mutation(async ({ ctx, input }) => {
      const { company } = await getManagerWithCompany(ctx.user.id);

      const [holiday] = await db
        .select()
        .from(schema.nonWorkingDayTable)
        .where(
          and(
            eq(schema.nonWorkingDayTable.id, input.id),
            eq(schema.nonWorkingDayTable.companyId, company.id),
            eq(schema.nonWorkingDayTable.type, "public_holiday")
          )
        )
        .limit(1);

      if (!holiday) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Holiday not found.",
        });
      }

      await db
        .delete(schema.nonWorkingDayTable)
        .where(eq(schema.nonWorkingDayTable.id, input.id));

      return { success: true };
    }),

  // Manager: List all pending leave requests in the company
  listLeaveRequests: protectedProcedure.query(async ({ ctx }) => {
    const { company } = await getManagerWithCompany(ctx.user.id);

    const requests = await db
      .select({
        id: schema.nonWorkingDayTable.id,
        employeeProfileId: schema.nonWorkingDayTable.employeeProfileId,
        type: schema.nonWorkingDayTable.type,
        startDate: schema.nonWorkingDayTable.startDate,
        endDate: schema.nonWorkingDayTable.endDate,
        reason: schema.nonWorkingDayTable.reason,
        status: schema.nonWorkingDayTable.status,
        createdAt: schema.nonWorkingDayTable.createdAt,
        employeeName: schema.userTable.name,
        employeeEmail: schema.userTable.email,
      })
      .from(schema.nonWorkingDayTable)
      .innerJoin(
        schema.employeeProfileTable,
        eq(
          schema.nonWorkingDayTable.employeeProfileId,
          schema.employeeProfileTable.id
        )
      )
      .innerJoin(
        schema.userTable,
        eq(schema.employeeProfileTable.userId, schema.userTable.id)
      )
      .where(
        and(
          eq(schema.nonWorkingDayTable.companyId, company.id),
          eq(schema.nonWorkingDayTable.status, "pending")
        )
      );

    return requests;
  }),

  // Manager: Approve a leave request
  approveLeave: protectedProcedure
    .input(approveRejectLeaveInput)
    .mutation(async ({ ctx, input }) => {
      const { managerProfile, company } = await getManagerWithCompany(
        ctx.user.id
      );

      const [leave] = await db
        .select()
        .from(schema.nonWorkingDayTable)
        .where(
          and(
            eq(schema.nonWorkingDayTable.id, input.id),
            eq(schema.nonWorkingDayTable.companyId, company.id),
            eq(schema.nonWorkingDayTable.status, "pending")
          )
        )
        .limit(1);

      if (!leave) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Leave request not found or already processed.",
        });
      }

      await db
        .update(schema.nonWorkingDayTable)
        .set({
          status: "approved",
          approvedByManagerId: managerProfile.id,
        })
        .where(eq(schema.nonWorkingDayTable.id, input.id));

      return { id: input.id, status: "approved" };
    }),

  // Manager: Reject a leave request
  rejectLeave: protectedProcedure
    .input(approveRejectLeaveInput)
    .mutation(async ({ ctx, input }) => {
      const { managerProfile, company } = await getManagerWithCompany(
        ctx.user.id
      );

      const [leave] = await db
        .select()
        .from(schema.nonWorkingDayTable)
        .where(
          and(
            eq(schema.nonWorkingDayTable.id, input.id),
            eq(schema.nonWorkingDayTable.companyId, company.id),
            eq(schema.nonWorkingDayTable.status, "pending")
          )
        )
        .limit(1);

      if (!leave) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Leave request not found or already processed.",
        });
      }

      await db
        .update(schema.nonWorkingDayTable)
        .set({
          status: "rejected",
          approvedByManagerId: managerProfile.id,
        })
        .where(eq(schema.nonWorkingDayTable.id, input.id));

      return { id: input.id, status: "rejected" };
    }),

  // Shared: List public holidays (optionally filtered by year)
  listPublicHolidays: protectedProcedure
    .input(listPublicHolidaysInput)
    .query(async ({ ctx, input }) => {
      // Resolve company based on role
      let companyId: string;

      if (ctx.user.role === "manager") {
        const { company } = await getManagerWithCompany(ctx.user.id);
        companyId = company.id;
      } else {
        const { company } = await getEmployeeWithCompany(ctx.user.id);
        companyId = company.id;
      }

      const query = db
        .select()
        .from(schema.nonWorkingDayTable)
        .where(
          and(
            eq(schema.nonWorkingDayTable.companyId, companyId),
            eq(schema.nonWorkingDayTable.type, "public_holiday")
          )
        );

      const holidays = await query;

      if (input.year) {
        const yearStr = String(input.year);
        return holidays.filter((h) => h.startDate.startsWith(yearStr));
      }

      return holidays;
    }),

  // Employee: Submit a leave request
  requestLeave: protectedProcedure
    .input(requestLeaveInput)
    .mutation(async ({ ctx, input }) => {
      const { employeeProfile, company } = await getEmployeeWithCompany(
        ctx.user.id
      );

      // Validate date range
      if (input.startDate > input.endDate) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Start date must be before or equal to end date.",
        });
      }

      // For non-sick leave, block retroactive requests
      if (input.type === "approved_leave") {
        const today = new Date().toISOString().slice(0, 10);
        if (input.startDate < today) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Annual leave cannot be requested retroactively.",
          });
        }
      }

      // Check for overlapping approved/pending leave
      const overlapping = await db
        .select({ id: schema.nonWorkingDayTable.id })
        .from(schema.nonWorkingDayTable)
        .where(
          and(
            eq(schema.nonWorkingDayTable.companyId, company.id),
            eq(schema.nonWorkingDayTable.employeeProfileId, employeeProfile.id),
            lte(schema.nonWorkingDayTable.startDate, input.endDate),
            gte(schema.nonWorkingDayTable.endDate, input.startDate)
          )
        )
        .limit(1);

      if (overlapping.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "You already have a leave request overlapping these dates.",
        });
      }

      const id = randomUUID();
      await db.insert(schema.nonWorkingDayTable).values({
        id,
        companyId: company.id,
        employeeProfileId: employeeProfile.id,
        type: input.type,
        startDate: input.startDate,
        endDate: input.endDate,
        reason: input.reason,
        status: "pending",
        requestedByEmployeeId: employeeProfile.id,
      });

      return {
        id,
        type: input.type,
        startDate: input.startDate,
        endDate: input.endDate,
        reason: input.reason,
        status: "pending",
      };
    }),

  // Employee: Get my leave requests
  getMyLeave: protectedProcedure.query(async ({ ctx }) => {
    const { employeeProfile } = await getEmployeeWithCompany(ctx.user.id);

    const leaves = await db
      .select()
      .from(schema.nonWorkingDayTable)
      .where(
        and(
          eq(
            schema.nonWorkingDayTable.requestedByEmployeeId,
            employeeProfile.id
          )
        )
      );

    return leaves;
  }),
});
