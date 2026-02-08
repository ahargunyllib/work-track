import { sql } from "drizzle-orm";
import { sqliteTable } from "drizzle-orm/sqlite-core";
import { userTable } from "./auth";

export const companyTable = sqliteTable("companies", (t) => ({
  id: t.text().primaryKey(),
  name: t.text().notNull().unique(),
  country: t.text().notNull(),
  timezone: t.text().notNull(),
  workStartTime: t.text().notNull(),
  workEndTime: t.text().notNull(),
  gracePeriodMinutes: t.integer().notNull(),
  code: t.text().notNull().unique(),
  latePenaltyRate: t.integer().notNull(),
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
