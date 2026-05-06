import { Router, type IRouter } from "express";
import { db, itemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

type CachedRecipes = {
  recipes: unknown[];
  usedIngredients: string[];
  cachedAt: number;
  ingredientKey: string;
};

let cache: CachedRecipes | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function ingredientKey(ingredients: string[]): string {
  return [...ingredients].sort().join(",");
}

router.get("/recipes/suggestions", async (req, res): Promise<void> => {
  const allItems = await db
    .select()
    .from(itemsTable)
    .where(eq(itemsTable.checked, false));

  const uncheckedIngredients = [
    ...new Set(allItems.map((i) => i.name.toLowerCase())),
  ];

  if (uncheckedIngredients.length === 0) {
    res.json({ recipes: [], usedIngredients: [] });
    return;
  }

  const key = ingredientKey(uncheckedIngredients);
  const now = Date.now();

  if (cache && cache.ingredientKey === key && now - cache.cachedAt < CACHE_TTL_MS) {
    req.log.info({ cacheAge: now - cache.cachedAt }, "Serving cached recipes");
    res.json({ recipes: cache.recipes, usedIngredients: cache.usedIngredients });
    return;
  }

  const ingredientList = uncheckedIngredients.slice(0, 20).join(", ");

  const systemPrompt = `Je bent een Nederlandse kookassistent. Geef altijd antwoord als puur JSON zonder markdown codeblokken.`;

  const userPrompt = `Maak 5 Nederlandse recepten op basis van deze beschikbare ingrediënten: ${ingredientList}

Vereisten:
- Minimaal 1 vegetarisch recept (isVegetarian: true)
- matchScore = aantal beschikbare ingrediënten in het recept
- available: true als het ingrediënt beschikbaar is, false als extra benodigde ingrediënt

Geef JSON terug in dit exacte formaat (geen markdown):
{"recipes":[{"title":"string","description":"string","duration":"string","servings":4,"isVegetarian":false,"matchScore":3,"ingredients":[{"name":"string","available":true}]}]}`;

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: "gpt-5",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });
  } catch (err) {
    req.log.error({ err }, "OpenAI API call failed");
    res.status(500).json({ error: "AI service niet beschikbaar" });
    return;
  }

  const choice = completion.choices[0];
  req.log.info({
    finish: choice?.finish_reason,
    contentLen: choice?.message?.content?.length ?? 0,
  }, "AI response received");

  const raw = choice?.message?.content ?? "";

  if (!raw) {
    req.log.error({ choice: JSON.stringify(choice) }, "Empty AI response");
    res.status(500).json({ error: "Lege AI response ontvangen" });
    return;
  }

  let parsed: { recipes: unknown[] };
  try {
    const cleaned = raw
      .replace(/^```json\s*/im, "")
      .replace(/^```\s*/im, "")
      .replace(/\s*```\s*$/im, "")
      .trim();
    parsed = JSON.parse(cleaned);
  } catch {
    req.log.error({ raw: raw.substring(0, 500) }, "Failed to parse AI recipe response");
    res.status(500).json({ error: "Kon recepten niet verwerken" });
    return;
  }

  const recipes = (parsed.recipes ?? []).map((r: unknown) => {
    const recipe = r as Record<string, unknown>;
    const title = String(recipe.title ?? "");
    const searchQuery = encodeURIComponent(title);
    return {
      ...recipe,
      ahUrl: `https://www.ah.nl/allerhande/zoeken?query=${searchQuery}`,
      libelleUrl: `https://www.libelle-lekker.be/zoeken/recepten?query=${searchQuery}`,
    };
  });

  cache = { recipes, usedIngredients: uncheckedIngredients, cachedAt: now, ingredientKey: key };

  res.json({ recipes, usedIngredients: uncheckedIngredients });
});

export default router;
