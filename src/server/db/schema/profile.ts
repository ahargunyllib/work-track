import { sql } from "drizzle-orm";
import { sqliteTable } from "drizzle-orm/sqlite-core";
import { userTable } from "./auth";
import { companyTable } from "./company";

export const managerProfileTable = sqliteTable("manager_profiles", (t) => ({
  id: t.text().primaryKey(),
  userId: t
    .text()
    .notNull()
    .references(() => userTable.id),
  companyId: t.text().references(() => companyTable.id),
  createdAt: t
    .integer({ mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: t
    .integer({ mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
}));

export const employeeProfileTable = sqliteTable("employee_profiles", (t) => ({
  id: t.text().primaryKey(),
  userId: t
    .text()
    .notNull()
    .references(() => userTable.id),
  jobTitle: t.text().notNull(),
  joinDate: t.integer({ mode: "timestamp_ms" }).notNull(),
  companyId: t
    .text()
    .notNull()
    .references(() => companyTable.id),
  createdByManagerId: t
    .text()
    .notNull()
    .references(() => userTable.id),
  createdAt: t
    .integer({ mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: t
    .integer({ mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
}));
