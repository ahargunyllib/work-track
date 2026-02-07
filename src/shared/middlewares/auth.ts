import { auth } from "@/shared/lib/auth";
import { redirect } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";

export const authMiddleware = createMiddleware().server(
  async ({ next, request }) => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    const callbackUrl = new URL(request.url);

    if (!session) {
      throw redirect({
        to: "/auth/login",
        search: { callbackUrl: callbackUrl.toString() },
      });
    }

    return await next();
  }
);
