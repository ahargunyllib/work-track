import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import { createTRPCRouter } from "../init";
import { attendanceRouter } from "./attendance";
import { authRouter } from "./auth";
import { companyRouter } from "./company";
import { employeeRouter } from "./employee";
import { nonWorkingDayRouter } from "./non-working-day";

export const trpcRouter = createTRPCRouter({
  auth: authRouter,
  company: companyRouter,
  employee: employeeRouter,
  attendance: attendanceRouter,
  nonWorkingDay: nonWorkingDayRouter,
});

export type TRPCRouter = typeof trpcRouter;
export type RouterInputs = inferRouterInputs<TRPCRouter>;
export type RouterOutputs = inferRouterOutputs<TRPCRouter>;
