import { createFileRoute } from "@tanstack/react-router";
import { getUsers } from "../../shared/actions/users";

export const Route = createFileRoute("/api/users")({
  server: {
    handlers: {
      GET: async () => {
        const res = await getUsers();
        return new Response(JSON.stringify(res), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        });
      },
    },
  },
});
