import { db, schema } from "@/server/db";
import { createServerFn } from "@tanstack/react-start";

export const getUsers = createServerFn().handler(async () => {
  const users = await db.select().from(schema.usersTable);

  return {
    users,
  };
});
