import { env } from "@/shared/lib/env/server";
import { drizzle } from "drizzle-orm/d1";
import {
  accountTable,
  sessionTable,
  userTable,
  verificationTable,
} from "./schema/auth";

export const schema = {
  userTable,
  sessionTable,
  accountTable,
  verificationTable,
};

export const db = drizzle(env.D1Database, {
  schema,
  casing: "snake_case",
});
