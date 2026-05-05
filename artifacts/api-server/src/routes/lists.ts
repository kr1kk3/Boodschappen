import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, listsTable, itemsTable } from "@workspace/db";
import {
  CreateListBody,
  UpdateListParams,
  UpdateListBody,
  DeleteListParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/lists", async (req, res): Promise<void> => {
  const lists = await db.select().from(listsTable).orderBy(listsTable.createdAt);

  const counts = await db
    .select({
      listId: itemsTable.listId,
      total: sql<number>`count(*)::int`,
      checked: sql<number>`count(*) filter (where ${itemsTable.checked} = true)::int`,
    })
    .from(itemsTable)
    .groupBy(itemsTable.listId);

  const countMap = new Map(counts.map((c) => [c.listId, c]));

  const result = lists.map((list) => {
    const c = countMap.get(list.id);
    return {
      ...list,
      itemCount: c?.total ?? 0,
      checkedCount: c?.checked ?? 0,
    };
  });

  res.json(result);
});

router.post("/lists", async (req, res): Promise<void> => {
  const parsed = CreateListBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [list] = await db.insert(listsTable).values({ name: parsed.data.name }).returning();
  res.status(201).json({ ...list, itemCount: 0, checkedCount: 0 });
});

router.patch("/lists/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateListParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateListBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [list] = await db
    .update(listsTable)
    .set({ name: parsed.data.name })
    .where(eq(listsTable.id, params.data.id))
    .returning();

  if (!list) {
    res.status(404).json({ error: "Lijst niet gevonden" });
    return;
  }

  const [counts] = await db
    .select({
      total: sql<number>`count(*)::int`,
      checked: sql<number>`count(*) filter (where ${itemsTable.checked} = true)::int`,
    })
    .from(itemsTable)
    .where(eq(itemsTable.listId, list.id));

  res.json({
    ...list,
    itemCount: counts?.total ?? 0,
    checkedCount: counts?.checked ?? 0,
  });
});

router.delete("/lists/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteListParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [list] = await db
    .delete(listsTable)
    .where(eq(listsTable.id, params.data.id))
    .returning();

  if (!list) {
    res.status(404).json({ error: "Lijst niet gevonden" });
    return;
  }

  res.sendStatus(204);
});

export default router;
