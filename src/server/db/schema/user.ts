import { sqliteTable } from "drizzle-orm/sqlite-core";

export const usersTable = sqliteTable("users", (t) => ({
  id: t.integer().primaryKey({
    autoIncrement: true,
  }),
  name: t.text().notNull(),
  email: t.text().notNull().unique(),
  createdAt: t.integer().notNull(),
}));
