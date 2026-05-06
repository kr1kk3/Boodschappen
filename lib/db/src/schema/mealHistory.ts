import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const mealHistoryTable = pgTable("meal_history", {
  id: serial("id").primaryKey(),
  mealName: text("meal_name").notNull(),
  cookedAt: timestamp("cooked_at", { withTimezone: true }).notNull().defaultNow(),
});

export type MealHistory = typeof mealHistoryTable.$inferSelect;
