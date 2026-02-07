import { redirect } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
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
