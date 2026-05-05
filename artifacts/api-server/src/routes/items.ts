import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, itemsTable, listsTable, categoriesTable, purchaseHistoryTable } from "@workspace/db";
import {
  GetItemsParams,
  CreateItemParams,
  CreateItemBody,
  UpdateItemParams,
  UpdateItemBody,
  DeleteItemParams,
  TransferItemParams,
  TransferItemBody,
} from "@workspace/api-zod";
import { suggestCategory } from "../lib/categorize";

const router: IRouter = Router();

async function getItemWithCategory(id: number) {
  const rows = await db
    .select({
      id: itemsTable.id,
      listId: itemsTable.listId,
      categoryId: itemsTable.categoryId,
      categoryName: categoriesTable.name,
      name: itemsTable.name,
      checked: itemsTable.checked,
      createdAt: itemsTable.createdAt,
    })
    .from(itemsTable)
    .leftJoin(categoriesTable, eq(itemsTable.categoryId, categoriesTable.id))
    .where(eq(itemsTable.id, id));
  return rows[0] ?? null;
}

router.get("/lists/:listId/items", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.listId) ? req.params.listId[0] : req.params.listId;
  const params = GetItemsParams.safeParse({ listId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [list] = await db.select().from(listsTable).where(eq(listsTable.id, params.data.listId));
  if (!list) {
    res.status(404).json({ error: "Lijst niet gevonden" });
    return;
  }

  const items = await db
    .select({
      id: itemsTable.id,
      listId: itemsTable.listId,
      categoryId: itemsTable.categoryId,
      categoryName: categoriesTable.name,
      name: itemsTable.name,
      checked: itemsTable.checked,
      createdAt: itemsTable.createdAt,
    })
    .from(itemsTable)
    .leftJoin(categoriesTable, eq(itemsTable.categoryId, categoriesTable.id))
    .where(eq(itemsTable.listId, params.data.listId));

  res.json(items);
});

router.post("/lists/:listId/items", async (req, res): Promise<void> => {
  const rawListId = Array.isArray(req.params.listId) ? req.params.listId[0] : req.params.listId;
  const params = CreateItemParams.safeParse({ listId: parseInt(rawListId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [list] = await db.select().from(listsTable).where(eq(listsTable.id, params.data.listId));
  if (!list) {
    res.status(404).json({ error: "Lijst niet gevonden" });
    return;
  }

  const parsed = CreateItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let categoryId: number | null = parsed.data.categoryId ?? null;

  if (categoryId == null) {
    const suggestedName = suggestCategory(parsed.data.name);
    if (suggestedName) {
      const existing = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.name, suggestedName));

      if (existing.length > 0) {
        categoryId = existing[0].id;
      } else {
        const [newCat] = await db
          .insert(categoriesTable)
          .values({ name: suggestedName })
          .returning();
        categoryId = newCat.id;
      }
    }
  }

  const [item] = await db
    .insert(itemsTable)
    .values({
      listId: params.data.listId,
      name: parsed.data.name,
      checked: false,
      categoryId,
    })
    .returning();

  const result = await getItemWithCategory(item.id);
  res.status(201).json(result);
});

router.patch("/items/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateItemParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Partial<{ name: string; checked: boolean; categoryId: number | null }> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.checked !== undefined) updateData.checked = parsed.data.checked;
  if (parsed.data.categoryId !== undefined) updateData.categoryId = parsed.data.categoryId;

  const [before] = await db.select().from(itemsTable).where(eq(itemsTable.id, params.data.id));

  const [updated] = await db
    .update(itemsTable)
    .set(updateData)
    .where(eq(itemsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Product niet gevonden" });
    return;
  }

  if (parsed.data.checked === true && before && !before.checked) {
    const [list] = await db.select().from(listsTable).where(eq(listsTable.id, updated.listId));
    const [cat] = updated.categoryId
      ? await db.select().from(categoriesTable).where(eq(categoriesTable.id, updated.categoryId))
      : [];
    await db.insert(purchaseHistoryTable).values({
      itemName: updated.name,
      categoryName: cat?.name ?? null,
      listId: updated.listId,
      listName: list?.name ?? "Onbekend",
    });
  }

  const result = await getItemWithCategory(updated.id);
  res.json(result);
});

router.delete("/items/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteItemParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db
    .delete(itemsTable)
    .where(eq(itemsTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Product niet gevonden" });
    return;
  }

  res.sendStatus(204);
});

router.post("/items/:id/transfer", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = TransferItemParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = TransferItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db.select().from(itemsTable).where(eq(itemsTable.id, params.data.id));
  if (!item) {
    res.status(404).json({ error: "Product niet gevonden" });
    return;
  }

  const [targetList] = await db.select().from(listsTable).where(eq(listsTable.id, parsed.data.targetListId));
  if (!targetList) {
    res.status(404).json({ error: "Doellijst niet gevonden" });
    return;
  }

  if (parsed.data.action === "move") {
    const [moved] = await db
      .update(itemsTable)
      .set({ listId: parsed.data.targetListId, checked: false })
      .where(eq(itemsTable.id, params.data.id))
      .returning();

    const result = await getItemWithCategory(moved.id);
    res.json(result);
  } else {
    const [copied] = await db
      .insert(itemsTable)
      .values({
        listId: parsed.data.targetListId,
        name: item.name,
        categoryId: item.categoryId,
        checked: false,
      })
      .returning();

    const result = await getItemWithCategory(copied.id);
    res.json(result);
  }
});

export default router;
