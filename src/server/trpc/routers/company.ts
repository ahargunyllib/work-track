import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, schema } from "../../db";
import { generateUniqueCompanyCode } from "../../lib/company-utils";
import { createCompanyInput, joinByCodeInput } from "../dtos/company";
import { createTRPCRouter, protectedProcedure } from "../init";

export const companyRouter = createTRPCRouter({
  createCompany: protectedProcedure
    .input(createCompanyInput)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      const [existingProfile] = await db
        .select()
        .from(schema.managerProfileTable)
        .where(eq(schema.managerProfileTable.userId, userId))
        .limit(1);

      if (existingProfile?.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "You already belong to a company. A manager can only belong to one company.",
        });
      }

      const code = await generateUniqueCompanyCode();

      const companyId = randomUUID();
      await db.insert(schema.companyTable).values({
        id: companyId,
        name: input.name,
        country: input.country,
        timezone: input.timezone,
        workStartTime: input.workStartTime,
        workEndTime: input.workEndTime,
        gracePeriodMinutes: input.gracePeriodMinutes,
        latePenaltyRate: input.latePenaltyRate,
        code,
        createdByManagerId: userId,
      });

      if (existingProfile) {
        await db
          .update(schema.managerProfileTable)
          .set({ companyId })
          .where(eq(schema.managerProfileTable.userId, userId));
      } else {
        await db.insert(schema.managerProfileTable).values({
          id: randomUUID(),
          userId,
          companyId,
        });
      }

      return {
        id: companyId,
        name: input.name,
        code,
      };
    }),

  joinCompanyByCode: protectedProcedure
    .input(joinByCodeInput)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      const [existingProfile] = await db
        .select()
        .from(schema.managerProfileTable)
        .where(eq(schema.managerProfileTable.userId, userId))
        .limit(1);

      if (existingProfile?.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "You already belong to a company. A manager can only belong to one company.",
        });
      }

      const [company] = await db
        .select()
        .from(schema.companyTable)
        .where(eq(schema.companyTable.code, input.code.toUpperCase()))
        .limit(1);

      if (!company) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invalid company code. Please check and try again.",
        });
      }

      const companyId = company.id;
      if (!companyId) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Company ID is missing",
        });
      }

      if (existingProfile) {
        await db
          .update(schema.managerProfileTable)
          .set({ companyId })
          .where(eq(schema.managerProfileTable.userId, userId));
      } else {
        await db.insert(schema.managerProfileTable).values({
          id: randomUUID(),
          userId,
          companyId,
        });
      }

      return {
        id: companyId,
        name: company.name,
        code: company.code,
      };
    }),

  getCompanyInfo: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id;

    const [profile] = await db
      .select()
      .from(schema.managerProfileTable)
      .where(eq(schema.managerProfileTable.userId, userId))
      .limit(1);

    if (!profile?.companyId) {
      return null;
    }

    const [company] = await db
      .select()
      .from(schema.companyTable)
      .where(eq(schema.companyTable.id, profile.companyId))
      .limit(1);

    if (!company) {
      return null;
    }

    return company;
  }),

  checkUserHasCompany: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id;

    const [profile] = await db
      .select()
      .from(schema.managerProfileTable)
      .where(eq(schema.managerProfileTable.userId, userId))
      .limit(1);

    return {
      hasCompany: Boolean(profile?.companyId),
      companyId: profile?.companyId ?? null,
    };
  }),
});
