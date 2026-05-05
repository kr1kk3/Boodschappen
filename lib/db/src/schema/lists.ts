import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const listsTable = pgTable("lists", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertListSchema = createInsertSchema(listsTable).omit({ id: true, createdAt: true });
export type InsertList = z.infer<typeof insertListSchema>;
export type List = typeof listsTable.$inferSelect;
