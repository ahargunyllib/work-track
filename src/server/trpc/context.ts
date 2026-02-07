import { auth } from "@/shared/lib/auth";
import { tryCatch } from "@/shared/lib/try-catch";
import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

export const createContext = async ({ req }: FetchCreateContextFnOptions) => {
  const { data: session, error } = await tryCatch(
    auth.api.getSession({
      headers: req.headers,
    })
  );
  if (error) {
    return {
      session: null,
    };
  }

  return {
    session,
  };
};

export type Context = Awaited<ReturnType<typeof createContext>>;
