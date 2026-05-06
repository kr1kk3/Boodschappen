import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { ChefHat, ExternalLink, RefreshCw, Leaf, Clock, Users } from "lucide-react";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type RecipeIngredient = {
  name: string;
  available: boolean;
};

type Recipe = {
  title: string;
  description: string;
  duration: string;
  servings: number;
  isVegetarian: boolean;
  matchScore: number;
  ahUrl: string;
  libelleUrl: string;
  ingredients: RecipeIngredient[];
};

type RecipeSuggestionsResponse = {
  recipes: Recipe[];
  usedIngredients: string[];
};

async function fetchRecipeSuggestions(): Promise<RecipeSuggestionsResponse> {
  const res = await fetch("/api/recipes/suggestions");
  if (!res.ok) throw new Error("Fout bij ophalen recepten");
  return res.json();
}

export default function Recipes() {
  const [, setLocation] = useLocation();
  const [data, setData] = useState<RecipeSuggestionsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchRecipeSuggestions();
      setData(result);
    } catch {
      setError("Kon geen recepten ophalen. Probeer het opnieuw.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const recipes = data?.recipes ?? [];
  const usedIngredients = data?.usedIngredients ?? [];

  return (
    <Layout>
      <header className="mb-6 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-3 rounded-2xl text-primary">
            <ChefHat size={28} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Recepten</h1>
        </div>

        <div className="flex p-1 bg-muted rounded-xl w-full max-w-md">
          <Button
            variant="ghost"
            className="flex-1 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={() => setLocation("/")}
          >
            Lijsten
          </Button>
          <Button
            variant="ghost"
            className="flex-1 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={() => setLocation("/statistieken")}
          >
            Statistieken
          </Button>
          <Button variant="default" className="flex-1 rounded-lg shadow-sm">
            Recepten
          </Button>
        </div>
      </header>

      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">
          {isLoading
            ? "Recepten ophalen..."
            : usedIngredients.length > 0
            ? `Gebaseerd op ${usedIngredients.length} ingrediënten uit je lijsten`
            : "Voeg ingrediënten toe aan je lijsten voor suggesties"}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={load}
          disabled={isLoading}
          className="rounded-xl gap-2"
        >
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          Vernieuwen
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i} className="border-0 shadow-sm rounded-2xl">
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-5 bg-muted rounded w-2/3" />
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-4 bg-muted rounded w-4/5" />
                  <div className="flex gap-2 mt-4">
                    <div className="h-6 bg-muted rounded-full w-20" />
                    <div className="h-6 bg-muted rounded-full w-16" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16 px-4 bg-card rounded-3xl border border-dashed border-border">
          <ChefHat className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-1">Kan geen recepten laden</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={load} className="rounded-xl">Opnieuw proberen</Button>
        </div>
      ) : recipes.length === 0 ? (
        <div className="text-center py-16 px-4 bg-card rounded-3xl border border-dashed border-border">
          <ChefHat className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-1">Geen ingrediënten gevonden</h3>
          <p className="text-muted-foreground">
            Voeg producten toe aan een boodschappenlijst om receptsuggesties te krijgen.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {recipes.map((recipe, idx) => (
            <Card key={idx} className="border-0 shadow-sm rounded-2xl hover:shadow-md transition-shadow">
              <CardHeader className="pb-2 pt-5 px-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <CardTitle className="text-lg leading-snug">{recipe.title}</CardTitle>
                      {recipe.isVegetarian && (
                        <Badge variant="secondary" className="bg-green-100 text-green-700 border-0 gap-1 shrink-0">
                          <Leaf size={11} />
                          Vegetarisch
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{recipe.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-2xl font-bold text-primary">{recipe.matchScore}</div>
                    <div className="text-xs text-muted-foreground">match</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-6 pb-5">
                <div className="flex gap-4 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {recipe.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={12} />
                    {recipe.servings} personen
                  </span>
                </div>

                <div className="mb-4">
                  <p className="text-xs font-medium text-foreground mb-2">Ingrediënten:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {recipe.ingredients.map((ing, i) => (
                      <span
                        key={i}
                        className={`text-xs px-2.5 py-1 rounded-full ${
                          ing.available
                            ? "bg-primary/10 text-primary font-medium"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {ing.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <a
                    href={recipe.ahUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl bg-[#00AE4F]/10 text-[#00AE4F] hover:bg-[#00AE4F]/20 transition-colors"
                  >
                    <ExternalLink size={12} />
                    Zoek op AH Allerhande
                  </a>
                  <a
                    href={recipe.libelleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                  >
                    <ExternalLink size={12} />
                    Zoek op Libelle Lekker
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
