import { sql } from "drizzle-orm";
import { sqliteTable } from "drizzle-orm/sqlite-core";
import { companyTable } from "./company";
import { employeeProfileTable } from "./profile";

export const nonWorkingDayTable = sqliteTable("non_working_days", (t) => ({
  id: t.text().primaryKey(),
  companyId: t
    .text()
    .notNull()
    .references(() => companyTable.id),
  employeeProfileId: t.text().references(() => employeeProfileTable.id),
  type: t.text().notNull(),
  startDate: t.text().notNull(),
  endDate: t.text().notNull(),
  reason: t.text().notNull(),
  status: t.text().notNull(),
  requestedByEmployeeId: t.text().references(() => employeeProfileTable.id),
  approvedByManagerId: t.text().references(() => employeeProfileTable.id),
  createdAt: t
    .integer({ mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: t
    .integer({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
}));
