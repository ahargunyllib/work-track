import { createContext } from "@/server/trpc/context";
import { trpcRouter } from "@/server/trpc/routers";
import { createFileRoute } from "@tanstack/react-router";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

function handler({ request: req }: { request: Request }) {
  return fetchRequestHandler({
    req,
    router: trpcRouter,
    endpoint: "/api/trpc",
    createContext,
  });
}

export const Route = createFileRoute("/api/trpc/$")({
  server: {
    handlers: {
      GET: handler,
      POST: handler,
    },
  },
});
