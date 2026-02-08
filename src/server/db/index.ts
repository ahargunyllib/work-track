import { env } from "@/shared/lib/env/server";
import { drizzle } from "drizzle-orm/d1";
import { attendanceTable } from "./schema/attendance";
import {
  accountTable,
  sessionTable,
  userTable,
  verificationTable,
} from "./schema/auth";
import { companyTable } from "./schema/company";
import { nonWorkingDayTable } from "./schema/non-working-day";
import { employeeProfileTable, managerProfileTable } from "./schema/profile";

export const schema = {
  userTable,
  sessionTable,
  accountTable,
  verificationTable,

  attendanceTable,
  companyTable,
  nonWorkingDayTable,
  managerProfileTable,
  employeeProfileTable,
};

export const db = drizzle(env.D1Database, {
  schema,
  casing: "snake_case",
});
