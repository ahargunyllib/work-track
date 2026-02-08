import { db, schema } from "@/server/db";
import { redirect } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { eq } from "drizzle-orm";
import { auth } from "../lib/auth";

export const authMiddleware = createMiddleware().server(
  async ({ next, request }) => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    if (!session) {
      throw redirect({
        to: "/auth/login",
        search: { callbackUrl: new URL(request.url).pathname },
      });
    }

    return await next();
  }
);

export const requireRoleMiddleware = (role: string) =>
  createMiddleware().server(async ({ next, request }) => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    if (!session) {
      throw redirect({
        to: "/auth/login",
        search: { callbackUrl: new URL(request.url).pathname },
      });
    }

    if (session.user.role !== role) {
      throw redirect({
        to: "/auth/login",
        search: { callbackUrl: new URL(request.url).pathname },
      });
    }

    return await next();
  });

export const requireCompanyMiddleware = createMiddleware().server(
  async ({ next, request }) => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    if (!session) {
      throw redirect({
        to: "/auth/login",
        search: { callbackUrl: new URL(request.url).pathname },
      });
    }

    if (session.user.role !== "manager") {
      return await next();
    }

    const [profile] = await db
      .select()
      .from(schema.managerProfileTable)
      .where(eq(schema.managerProfileTable.userId, session.user.id))
      .limit(1);

    if (!profile?.companyId) {
      const currentPath = new URL(request.url).pathname;

      if (currentPath !== "/company/setup") {
        throw redirect({
          to: "/company/setup",
        });
      }
    }

    return await next();
  }
);
