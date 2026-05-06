import { Router, type IRouter } from "express";
import { sql, desc, count } from "drizzle-orm";
import { db, purchaseHistoryTable, listsTable, mealHistoryTable } from "@workspace/db";

const router: IRouter = Router();

const DUTCH_DAYS = ["Zondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag"];

router.get("/stats/overview", async (_req, res): Promise<void> => {
  const [totals] = await db
    .select({
      totalChecked: sql<number>`count(*)::int`,
      uniqueProducts: sql<number>`count(distinct lower(${purchaseHistoryTable.itemName}))::int`,
      lastShoppingDate: sql<string | null>`max(${purchaseHistoryTable.checkedAt})`,
    })
    .from(purchaseHistoryTable);

  const [favCat] = await db
    .select({
      name: purchaseHistoryTable.categoryName,
      cnt: sql<number>`count(*)::int`,
    })
    .from(purchaseHistoryTable)
    .where(sql`${purchaseHistoryTable.categoryName} is not null`)
    .groupBy(purchaseHistoryTable.categoryName)
    .orderBy(desc(sql`count(*)`))
    .limit(1);

  const [listCount] = await db.select({ total: count() }).from(listsTable);

  const [favMeal] = await db
    .select({
      name: mealHistoryTable.mealName,
      cnt: sql<number>`count(*)::int`,
    })
    .from(mealHistoryTable)
    .groupBy(mealHistoryTable.mealName)
    .orderBy(desc(sql`count(*)`))
    .limit(1);

  // Weekly average: total purchases / weeks since first purchase
  const [firstPurchase] = await db
    .select({ firstDate: sql<string | null>`min(${purchaseHistoryTable.checkedAt})` })
    .from(purchaseHistoryTable);

  let weeklyAverage = 0;
  if (firstPurchase?.firstDate && totals.totalChecked > 0) {
    const first = new Date(firstPurchase.firstDate);
    const now = new Date();
    const weeks = Math.max(1, (now.getTime() - first.getTime()) / (1000 * 60 * 60 * 24 * 7));
    weeklyAverage = Math.round((totals.totalChecked / weeks) * 10) / 10;
  }

  res.json({
    totalChecked: totals.totalChecked ?? 0,
    uniqueProducts: totals.uniqueProducts ?? 0,
    favoriteCategory: favCat?.name ?? null,
    lastShoppingDate: totals.lastShoppingDate ?? null,
    weeklyAverage,
    totalLists: listCount?.total ?? 0,
    favoriteMeal: favMeal?.name ?? null,
  });
});

router.get("/stats/top-products", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      name: sql<string>`lower(${purchaseHistoryTable.itemName})`,
      categoryName: purchaseHistoryTable.categoryName,
      count: sql<number>`count(*)::int`,
      lastCheckedAt: sql<string>`max(${purchaseHistoryTable.checkedAt})`,
      lists: sql<string[]>`array_agg(distinct ${purchaseHistoryTable.listName})`,
    })
    .from(purchaseHistoryTable)
    .groupBy(sql`lower(${purchaseHistoryTable.itemName})`, purchaseHistoryTable.categoryName)
    .orderBy(desc(sql`count(*)`))
    .limit(10);

  const result = rows.map((r) => ({
    name: r.name.charAt(0).toUpperCase() + r.name.slice(1),
    categoryName: r.categoryName,
    count: r.count,
    lastCheckedAt: r.lastCheckedAt,
    lists: r.lists.filter(Boolean),
  }));

  res.json(result);
});

router.get("/stats/products", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      name: sql<string>`lower(${purchaseHistoryTable.itemName})`,
      categoryName: purchaseHistoryTable.categoryName,
      count: sql<number>`count(*)::int`,
      lastCheckedAt: sql<string>`max(${purchaseHistoryTable.checkedAt})`,
      lists: sql<string[]>`array_agg(distinct ${purchaseHistoryTable.listName})`,
    })
    .from(purchaseHistoryTable)
    .groupBy(sql`lower(${purchaseHistoryTable.itemName})`, purchaseHistoryTable.categoryName)
    .orderBy(desc(sql`count(*)`));

  const result = rows.map((r) => ({
    name: r.name.charAt(0).toUpperCase() + r.name.slice(1),
    categoryName: r.categoryName,
    count: r.count,
    lastCheckedAt: r.lastCheckedAt,
    lists: r.lists.filter(Boolean),
  }));

  res.json(result);
});

router.get("/stats/categories", async (_req, res): Promise<void> => {
  const [total] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(purchaseHistoryTable)
    .where(sql`${purchaseHistoryTable.categoryName} is not null`);

  const rows = await db
    .select({
      name: purchaseHistoryTable.categoryName,
      count: sql<number>`count(*)::int`,
    })
    .from(purchaseHistoryTable)
    .where(sql`${purchaseHistoryTable.categoryName} is not null`)
    .groupBy(purchaseHistoryTable.categoryName)
    .orderBy(desc(sql`count(*)`));

  const t = total?.total ?? 0;
  const result = rows.map((r) => ({
    name: r.name!,
    count: r.count,
    percentage: t > 0 ? Math.round((r.count / t) * 1000) / 10 : 0,
  }));

  res.json(result);
});

router.get("/stats/weekdays", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      dow: sql<number>`extract(dow from ${purchaseHistoryTable.checkedAt})::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(purchaseHistoryTable)
    .groupBy(sql`extract(dow from ${purchaseHistoryTable.checkedAt})`)
    .orderBy(sql`extract(dow from ${purchaseHistoryTable.checkedAt})`);

  const dowMap = new Map(rows.map((r) => [r.dow, r.count]));
  const result = DUTCH_DAYS.map((day, i) => ({
    day,
    count: dowMap.get(i) ?? 0,
  }));

  res.json(result);
});

router.get("/stats/meals", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      name: sql<string>`lower(${mealHistoryTable.mealName})`,
      count: sql<number>`count(*)::int`,
      lastCookedAt: sql<string>`max(${mealHistoryTable.cookedAt})`,
    })
    .from(mealHistoryTable)
    .groupBy(sql`lower(${mealHistoryTable.mealName})`)
    .orderBy(desc(sql`count(*)`));

  const result = rows.map((r) => ({
    name: r.name.charAt(0).toUpperCase() + r.name.slice(1),
    count: r.count,
    lastCookedAt: r.lastCookedAt,
  }));

  res.json(result);
});

router.get("/stats/not-recently-bought", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      name: sql<string>`lower(${purchaseHistoryTable.itemName})`,
      categoryName: purchaseHistoryTable.categoryName,
      lastCheckedAt: sql<string>`max(${purchaseHistoryTable.checkedAt})`,
    })
    .from(purchaseHistoryTable)
    .groupBy(sql`lower(${purchaseHistoryTable.itemName})`, purchaseHistoryTable.categoryName)
    .having(sql`max(${purchaseHistoryTable.checkedAt}) < now() - interval '14 days'`)
    .orderBy(sql`max(${purchaseHistoryTable.checkedAt})`);

  const now = new Date();
  const result = rows.map((r) => {
    const last = new Date(r.lastCheckedAt);
    const daysSince = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    return {
      name: r.name.charAt(0).toUpperCase() + r.name.slice(1),
      categoryName: r.categoryName,
      lastCheckedAt: r.lastCheckedAt,
      daysSince,
    };
  });

  res.json(result);
});

export default router;
