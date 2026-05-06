import { useState } from "react";
import { useLocation } from "wouter";
import { Plus, Trash2, UtensilsCrossed } from "lucide-react";
import {
  useGetMeals,
  getGetMealsQueryKey,
  useCreateMeal,
  useUpdateMeal,
  useDeleteMeal,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

export default function Maaltijden() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: meals, isLoading } = useGetMeals({
    query: { refetchInterval: 3000, queryKey: getGetMealsQueryKey() },
  });
  const createMeal = useCreateMeal();
  const updateMeal = useUpdateMeal();
  const deleteMeal = useDeleteMeal();

  const [newMealName, setNewMealName] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMealName.trim()) return;
    createMeal.mutate(
      { data: { name: newMealName.trim() } },
      {
        onSuccess: () => {
          setNewMealName("");
          queryClient.invalidateQueries({ queryKey: getGetMealsQueryKey() });
        },
      }
    );
  };

  const handleToggle = (id: number, checked: boolean) => {
    updateMeal.mutate(
      { id, data: { checked } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetMealsQueryKey() }) }
    );
  };

  const handleDelete = (id: number) => {
    deleteMeal.mutate(
      { id },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetMealsQueryKey() }) }
    );
  };

  const unchecked = (meals ?? []).filter((m) => !m.checked).sort((a, b) => a.name.localeCompare(b.name, "nl"));
  const checked = (meals ?? []).filter((m) => m.checked).sort((a, b) => a.name.localeCompare(b.name, "nl"));

  return (
    <Layout>
      <header className="mb-6 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-3 rounded-2xl text-primary">
            <UtensilsCrossed size={28} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Wat schaft de pot?</h1>
        </div>

        <div className="flex p-1 bg-muted rounded-xl w-full max-w-md">
          <Button
            variant="default"
            className="flex-1 rounded-lg shadow-sm"
          >
            Maaltijden
          </Button>
          <Button
            variant="ghost"
            className="flex-1 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={() => setLocation("/")}
          >
            Boodschappen
          </Button>
          <Button
            variant="ghost"
            className="flex-1 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={() => setLocation("/statistieken")}
          >
            Statistieken
          </Button>
        </div>
      </header>

      <form onSubmit={handleCreate} className="flex gap-2 mb-8">
        <Input
          value={newMealName}
          onChange={(e) => setNewMealName(e.target.value)}
          placeholder="Gerecht toevoegen..."
          className="bg-card shadow-sm border-0 h-12 text-lg rounded-xl"
        />
        <Button
          type="submit"
          disabled={!newMealName.trim() || createMeal.isPending}
          className="h-12 px-6 rounded-xl shadow-sm"
        >
          <Plus className="mr-2" size={20} />
          Toevoegen
        </Button>
      </form>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="h-16 animate-pulse bg-muted rounded-2xl border-0" />
          ))}
        </div>
      ) : meals?.length === 0 ? (
        <div className="text-center py-16 px-4 bg-card rounded-3xl border border-dashed border-border">
          <UtensilsCrossed className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-1">Nog geen gerechten</h3>
          <p className="text-muted-foreground">Voeg hierboven een gerecht toe voor deze week.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {unchecked.map((meal) => (
            <Card
              key={meal.id}
              className="group flex items-center gap-4 px-5 py-4 rounded-2xl border-0 shadow-sm bg-card"
            >
              <Checkbox
                checked={meal.checked}
                onCheckedChange={(val) => handleToggle(meal.id, Boolean(val))}
                className="h-5 w-5 shrink-0"
              />
              <span className="flex-1 text-base font-medium text-foreground">{meal.name}</span>
              <button
                onClick={() => handleDelete(meal.id)}
                className="p-2 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity rounded-full hover:bg-destructive/10"
                aria-label="Gerecht verwijderen"
              >
                <Trash2 size={16} />
              </button>
            </Card>
          ))}

          {checked.length > 0 && (
            <>
              {unchecked.length > 0 && <div className="border-t border-border/50 my-4" />}
              {checked.map((meal) => (
                <Card
                  key={meal.id}
                  className="group flex items-center gap-4 px-5 py-4 rounded-2xl border-0 shadow-sm bg-muted/40"
                >
                  <Checkbox
                    checked={meal.checked}
                    onCheckedChange={(val) => handleToggle(meal.id, Boolean(val))}
                    className="h-5 w-5 shrink-0"
                  />
                  <span className="flex-1 text-base text-muted-foreground line-through">{meal.name}</span>
                  <button
                    onClick={() => handleDelete(meal.id)}
                    className="p-2 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity rounded-full hover:bg-destructive/10"
                    aria-label="Gerecht verwijderen"
                  >
                    <Trash2 size={16} />
                  </button>
                </Card>
              ))}
            </>
          )}
        </div>
      )}
    </Layout>
  );
}
