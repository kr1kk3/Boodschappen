import { useState } from "react";
import { Link, useLocation } from "wouter";
import { format } from "date-fns";
import { nl } from "date-fns/locale";
import { Plus, Trash2, ShoppingBasket } from "lucide-react";
import { 
  useGetLists, 
  getGetListsQueryKey,
  useCreateList, 
  useDeleteList 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export default function Home() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: lists, isLoading } = useGetLists({ query: { refetchInterval: 3000, queryKey: getGetListsQueryKey() } });
  const createList = useCreateList();
  const deleteList = useDeleteList();

  const [newListName, setNewListName] = useState("");

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    createList.mutate({ data: { name: newListName } }, {
      onSuccess: () => {
        setNewListName("");
        queryClient.invalidateQueries({ queryKey: getGetListsQueryKey() });
      }
    });
  };

  const handleDeleteList = (e: React.MouseEvent, id: number) => {
    e.preventDefault(); // Prevent navigating to list
    if (!confirm("Weet je zeker dat je deze lijst wilt verwijderen?")) return;
    
    deleteList.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetListsQueryKey() });
      }
    });
  };

  return (
    <Layout>
      <header className="mb-6 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-3 rounded-2xl text-primary">
            <ShoppingBasket size={28} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Boodschappen</h1>
        </div>

        <div className="flex p-1 bg-muted rounded-xl w-full max-w-md">
          <Button 
            variant="default" 
            className="flex-1 rounded-lg shadow-sm"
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
          <Button
            variant="ghost"
            className="flex-1 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={() => setLocation("/recepten")}
          >
            Recepten
          </Button>
        </div>
      </header>

      <form onSubmit={handleCreateList} className="flex gap-2 mb-8">
        <Input 
          value={newListName}
          onChange={(e) => setNewListName(e.target.value)}
          placeholder="Nieuwe lijst..." 
          className="bg-card shadow-sm border-0 h-12 text-lg rounded-xl"
        />
        <Button 
          type="submit" 
          disabled={!newListName.trim() || createList.isPending}
          className="h-12 px-6 rounded-xl shadow-sm"
        >
          <Plus className="mr-2" size={20} />
          Toevoegen
        </Button>
      </form>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="h-24 animate-pulse bg-muted rounded-2xl border-0" />
          ))}
        </div>
      ) : lists?.length === 0 ? (
        <div className="text-center py-16 px-4 bg-card rounded-3xl border border-dashed border-border">
          <ShoppingBasket className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-1">Geen lijsten gevonden</h3>
          <p className="text-muted-foreground">Maak hierboven een nieuwe boodschappenlijst aan.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {lists?.map((list) => {
            const progress = list.itemCount === 0 ? 0 : (list.checkedCount / list.itemCount) * 100;
            const isDone = list.itemCount > 0 && list.checkedCount === list.itemCount;

            return (
              <Link key={list.id} href={`/lists/${list.id}`}>
                <Card className={`group relative p-5 rounded-2xl border-0 shadow-sm transition-all hover:shadow-md cursor-pointer ${isDone ? 'bg-muted/50 opacity-70' : 'bg-card'}`}>
                  <button 
                    onClick={(e) => handleDeleteList(e, list.id)}
                    className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity rounded-full hover:bg-destructive/10"
                    aria-label="Lijst verwijderen"
                  >
                    <Trash2 size={16} />
                  </button>
                  
                  <h3 className="font-semibold text-lg pr-8 truncate mb-1">{list.name}</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    {format(new Date(list.createdAt), "d MMMM yyyy", { locale: nl })}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {list.checkedCount} van {list.itemCount} items
                      </span>
                      <span className="font-medium text-foreground">
                        {Math.round(progress)}%
                      </span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </Layout>
  );
}