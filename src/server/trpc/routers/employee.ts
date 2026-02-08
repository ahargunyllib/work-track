import { auth } from "@/shared/lib/auth";
import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, schema } from "../../db";
import { createEmployeeInput } from "../dtos/employee";
import { createTRPCRouter, protectedProcedure } from "../init";

export const employeeRouter = createTRPCRouter({
  createEmployee: protectedProcedure
    .input(createEmployeeInput)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      const [managerProfile] = await db
        .select()
        .from(schema.managerProfileTable)
        .where(eq(schema.managerProfileTable.userId, userId))
        .limit(1);

      if (!managerProfile?.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You must belong to a company to create employees.",
        });
      }

      const companyId = managerProfile.companyId;

      const [existingEmployee] = await db
        .select({ id: schema.employeeProfileTable.id })
        .from(schema.employeeProfileTable)
        .innerJoin(
          schema.userTable,
          eq(schema.employeeProfileTable.userId, schema.userTable.id)
        )
        .where(
          and(
            eq(schema.employeeProfileTable.companyId, companyId),
            eq(schema.userTable.email, input.email)
          )
        )
        .limit(1);

      if (existingEmployee) {
        throw new TRPCError({
          code: "CONFLICT",
          message:
            "An employee with this email already exists in your company.",
        });
      }

      const signUpResult = await auth.api.signUpEmail({
        body: {
          name: input.name,
          email: input.email,
          password: "password",
          role: "employee",
        },
      });

      if (!signUpResult?.user?.id) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create user account.",
        });
      }

      const newUserId = signUpResult.user.id;

      await db
        .update(schema.userTable)
        .set({ role: "employee" })
        .where(eq(schema.userTable.id, newUserId));

      await db.insert(schema.employeeProfileTable).values({
        id: randomUUID(),
        userId: newUserId,
        jobTitle: input.jobTitle,
        joinDate: new Date(input.joinDate),
        companyId,
        createdByManagerId: userId,
      });

      return {
        id: newUserId,
        name: input.name,
        email: input.email,
        jobTitle: input.jobTitle,
        joinDate: input.joinDate,
      };
    }),

  listEmployees: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id;

    const [managerProfile] = await db
      .select()
      .from(schema.managerProfileTable)
      .where(eq(schema.managerProfileTable.userId, userId))
      .limit(1);

    if (!managerProfile?.companyId) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "You must belong to a company to view employees.",
      });
    }

    const employees = await db
      .select({
        id: schema.employeeProfileTable.id,
        userId: schema.employeeProfileTable.userId,
        name: schema.userTable.name,
        email: schema.userTable.email,
        jobTitle: schema.employeeProfileTable.jobTitle,
        joinDate: schema.employeeProfileTable.joinDate,
        createdAt: schema.employeeProfileTable.createdAt,
      })
      .from(schema.employeeProfileTable)
      .innerJoin(
        schema.userTable,
        eq(schema.employeeProfileTable.userId, schema.userTable.id)
      )
      .where(
        eq(schema.employeeProfileTable.companyId, managerProfile.companyId)
      );

    return employees;
  }),
});
