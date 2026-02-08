import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import { createTRPCRouter } from "../init";
import { authRouter } from "./auth";
import { companyRouter } from "./company";
import { employeeRouter } from "./employee";

export const trpcRouter = createTRPCRouter({
  auth: authRouter,
  company: companyRouter,
  employee: employeeRouter,
});

export type TRPCRouter = typeof trpcRouter;
export type RouterInputs = inferRouterInputs<TRPCRouter>;
export type RouterOutputs = inferRouterOutputs<TRPCRouter>;
