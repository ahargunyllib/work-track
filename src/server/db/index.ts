import { env } from "@/shared/lib/env";
import { drizzle } from "drizzle-orm/d1";
import { usersTable } from "./schema/user";

export const schema = {
  usersTable,
};

export const db = drizzle(env.D1Database, {
  schema,
});
