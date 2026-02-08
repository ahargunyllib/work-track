import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  loader: ({ location }) => {
    if (location.pathname === "/") {
      redirect({
        to: "/auth/login",
        throw: true,
      });
    }
  },
});
