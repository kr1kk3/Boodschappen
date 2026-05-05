import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { listsTable } from "./lists";

export const purchaseHistoryTable = pgTable("purchase_history", {
  id: serial("id").primaryKey(),
  itemName: text("item_name").notNull(),
  categoryName: text("category_name"),
  listId: integer("list_id").references(() => listsTable.id, { onDelete: "set null" }),
  listName: text("list_name").notNull(),
  checkedAt: timestamp("checked_at", { withTimezone: true }).notNull().defaultNow(),
});

export type PurchaseHistory = typeof purchaseHistoryTable.$inferSelect;
