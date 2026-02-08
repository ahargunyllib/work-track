import { sql } from "drizzle-orm";
import { sqliteTable } from "drizzle-orm/sqlite-core";
import { companyTable } from "./company";
import { employeeProfileTable } from "./profile";

export const attendanceTable = sqliteTable("attendances", (t) => ({
  id: t.text().primaryKey(),
  employeeProfileId: t
    .text()
    .notNull()
    .references(() => employeeProfileTable.id),
  companyId: t
    .text()
    .notNull()
    .references(() => companyTable.id),
  date: t.text().notNull(),
  checkInTime: t.text().notNull(),
  checkInLocation: t.text().notNull(),
  checkInIpAddress: t.text().notNull(),
  checkInDeviceInfo: t.text().notNull(),
  checkOutTime: t.text(),
  checkOutLocation: t.text(),
  checkOutIpAddress: t.text(),
  checkOutDeviceInfo: t.text(),
  status: t.text().notNull(),
  lateMinutes: t.integer().notNull(),
  penaltyPercentage: t.integer().notNull(),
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
