import { createServerFn } from "@tanstack/react-start";

export const getHealth = createServerFn().handler(() => {
  return {
    status: "ok",
    timestamp: Date.now(),
  };
});
