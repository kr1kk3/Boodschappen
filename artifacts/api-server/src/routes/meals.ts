import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, mealsTable, mealHistoryTable } from "@workspace/db";
import { CreateMealBody, UpdateMealBody, UpdateMealParams, DeleteMealParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/meals", async (_req, res): Promise<void> => {
  const meals = await db.select().from(mealsTable).orderBy(mealsTable.name);
  res.json(meals);
});

router.post("/meals", async (req, res): Promise<void> => {
  const parsed = CreateMealBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [meal] = await db.insert(mealsTable).values({ name: parsed.data.name, checked: false }).returning();
  res.status(201).json(meal);
});

router.patch("/meals/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateMealParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateMealBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [before] = await db.select().from(mealsTable).where(eq(mealsTable.id, params.data.id));

  const updateData: Partial<{ name: string; checked: boolean }> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.checked !== undefined) updateData.checked = parsed.data.checked;

  const [updated] = await db
    .update(mealsTable)
    .set(updateData)
    .where(eq(mealsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Gerecht niet gevonden" });
    return;
  }

  if (parsed.data.checked === true && before && !before.checked) {
    await db.insert(mealHistoryTable).values({ mealName: updated.name });
  }

  res.json(updated);
});

router.delete("/meals/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteMealParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [meal] = await db.delete(mealsTable).where(eq(mealsTable.id, params.data.id)).returning();
  if (!meal) {
    res.status(404).json({ error: "Gerecht niet gevonden" });
    return;
  }
  res.sendStatus(204);
});

export default router;
