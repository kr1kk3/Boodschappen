import { useState, useMemo } from "react";
import { useRoute, Link } from "wouter";
import { ChevronLeft, Plus, Trash2, ArrowRightLeft, Settings2, Check } from "lucide-react";
import { 
  useGetItems, 
  getGetItemsQueryKey,
  useCreateItem, 
  useUpdateItem, 
  useDeleteItem,
  useTransferItem,
  useGetLists,
  getGetListsQueryKey,
  useGetCategories,
  useCreateCategory,
  getGetCategoriesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

type SortMode = "alpha" | "category";

export default function ListPage() {
  const [, params] = useRoute("/lists/:id");
  const listId = params?.id ? parseInt(params.id, 10) : 0;
  
  const queryClient = useQueryClient();
  
  // Queries
  const { data: lists } = useGetLists({ query: { queryKey: getGetListsQueryKey() } });
  const { data: items = [], isLoading } = useGetItems(listId, { 
    query: { enabled: !!listId, refetchInterval: 3000, queryKey: getGetItemsQueryKey(listId) } 
  });
  const { data: categories = [] } = useGetCategories({ query: { queryKey: getGetCategoriesQueryKey() } });

  // Mutations
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();
  const deleteItem = useDeleteItem();
  const transferItem = useTransferItem();
  const createCategory = useCreateCategory();

  // State
  const [newItemName, setNewItemName] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("category");
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const currentList = lists?.find(l => l.id === listId);

  // Sorting items
  const sortedItems = useMemo(() => {
    const unchecked = items.filter(i => !i.checked);
    const checked = items.filter(i => i.checked);

    if (sortMode === "alpha") {
      unchecked.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      unchecked.sort((a, b) => {
        const catA = a.categoryName || "Zonder categorie";
        const catB = b.categoryName || "Zonder categorie";
        if (catA === catB) return a.name.localeCompare(b.name);
        return catA.localeCompare(catB);
      });
    }

    // Checked items are always alphabetical
    checked.sort((a, b) => a.name.localeCompare(b.name));

    return { unchecked, checked };
  }, [items, sortMode]);

  // Actions
  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    createItem.mutate({ listId, data: { name: newItemName } }, {
      onSuccess: () => {
        setNewItemName("");
        queryClient.invalidateQueries({ queryKey: getGetItemsQueryKey(listId) });
        queryClient.invalidateQueries({ queryKey: getGetListsQueryKey() });
      }
    });
  };

  const handleToggleCheck = (id: number, checked: boolean) => {
    updateItem.mutate({ id, data: { checked } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetItemsQueryKey(listId) });
        queryClient.invalidateQueries({ queryKey: getGetListsQueryKey() });
      }
    });
  };

  const handleDeleteItem = (id: number) => {
    deleteItem.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetItemsQueryKey(listId) });
        queryClient.invalidateQueries({ queryKey: getGetListsQueryKey() });
      }
    });
  };

  const handleTransfer = (id: number, targetListId: number, action: "move" | "copy") => {
    transferItem.mutate({ id, data: { targetListId, action } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetItemsQueryKey(listId) });
        queryClient.invalidateQueries({ queryKey: getGetListsQueryKey() });
      }
    });
  };

  const handleUpdateCategory = (id: number, categoryId: number | null) => {
    updateItem.mutate({ id, data: { categoryId } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetItemsQueryKey(listId) });
      }
    });
  };

  const startEditing = (item: any) => {
    setEditingItemId(item.id);
    setEditValue(item.name);
  };

  const saveEdit = (id: number) => {
    if (editValue.trim() !== "") {
      updateItem.mutate({ id, data: { name: editValue } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetItemsQueryKey(listId) });
          setEditingItemId(null);
        }
      });
    } else {
      setEditingItemId(null);
    }
  };

  const createAndAssignCategory = (itemName: string, itemId: number) => {
    const catName = prompt("Nieuwe categorie naam:");
    if (catName && catName.trim()) {
      createCategory.mutate({ data: { name: catName } }, {
        onSuccess: (cat) => {
          queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() });
          handleUpdateCategory(itemId, cat.id);
        }
      });
    }
  };

  if (!listId) return <Layout>Niet gevonden</Layout>;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ChevronLeft size={24} />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold truncate max-w-[200px] sm:max-w-xs text-foreground">
            {currentList?.name || "Boodschappen"}
          </h1>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="rounded-xl bg-card border-0 shadow-sm">
              <Settings2 size={16} className="mr-2" />
              Opties
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl w-56">
            <DropdownMenuLabel>Weergave</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setSortMode("category")} className="justify-between">
              Sorteren op categorie
              {sortMode === "category" && <Check size={16} />}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortMode("alpha")} className="justify-between">
              Sorteren op naam
              {sortMode === "alpha" && <Check size={16} />}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Quick Add Bar */}
      <form onSubmit={handleCreateItem} className="flex gap-2 mb-8 sticky top-4 z-10">
        <Input 
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder="Nieuw product..." 
          className="bg-card shadow-md border-0 h-14 text-lg rounded-2xl focus-visible:ring-primary/20"
        />
        <Button 
          type="submit" 
          size="icon"
          disabled={!newItemName.trim() || createItem.isPending}
          className="h-14 w-14 rounded-2xl shadow-md flex-shrink-0"
        >
          <Plus size={24} />
        </Button>
      </form>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Unchecked Items */}
          {sortedItems.unchecked.length > 0 ? (
            <div className="space-y-2">
              {sortedItems.unchecked.map(item => (
                <div key={item.id} className="flex items-center gap-3 bg-card p-3 rounded-2xl shadow-sm group">
                  <Checkbox 
                    checked={item.checked} 
                    onCheckedChange={(c) => handleToggleCheck(item.id, c === true)}
                    className="h-6 w-6 rounded-full border-2 border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                  />
                  
                  <div className="flex-1 min-w-0">
                    {editingItemId === item.id ? (
                      <Input
                        autoFocus
                        value={editValue}
                        onChange={e => setEditValue(e.target.value)}
                        onBlur={() => saveEdit(item.id)}
                        onKeyDown={e => e.key === 'Enter' && saveEdit(item.id)}
                        className="h-8 py-0 px-2 -ml-2 text-base font-medium"
                      />
                    ) : (
                      <span 
                        className="font-medium block truncate cursor-text"
                        onClick={() => startEditing(item)}
                      >
                        {item.name}
                      </span>
                    )}
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="text-xs text-muted-foreground hover:text-primary transition-colors mt-0.5 inline-block cursor-pointer">
                          {item.categoryName || "Categorie toevoegen"}
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="rounded-xl w-48 max-h-[300px] overflow-y-auto">
                        <DropdownMenuLabel>Kies een categorie</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleUpdateCategory(item.id, null)}>
                          Zonder categorie
                        </DropdownMenuItem>
                        {categories.map(cat => (
                          <DropdownMenuItem key={cat.id} onClick={() => handleUpdateCategory(item.id, cat.id)}>
                            {cat.name}
                          </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => createAndAssignCategory(item.name, item.id)}>
                          <Plus size={14} className="mr-2" /> Nieuwe categorie...
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                          <ArrowRightLeft size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl w-48">
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger>Verplaatsen naar</DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                            <DropdownMenuSubContent className="rounded-xl">
                              {lists?.filter(l => l.id !== listId).map(l => (
                                <DropdownMenuItem key={l.id} onClick={() => handleTransfer(item.id, l.id, "move")}>
                                  {l.name}
                                </DropdownMenuItem>
                              ))}
                              {lists?.filter(l => l.id !== listId).length === 0 && (
                                <DropdownMenuItem disabled>Geen andere lijsten</DropdownMenuItem>
                              )}
                            </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                        </DropdownMenuSub>
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger>Kopiëren naar</DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                            <DropdownMenuSubContent className="rounded-xl">
                              {lists?.filter(l => l.id !== listId).map(l => (
                                <DropdownMenuItem key={l.id} onClick={() => handleTransfer(item.id, l.id, "copy")}>
                                  {l.name}
                                </DropdownMenuItem>
                              ))}
                              {lists?.filter(l => l.id !== listId).length === 0 && (
                                <DropdownMenuItem disabled>Geen andere lijsten</DropdownMenuItem>
                              )}
                            </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                        </DropdownMenuSub>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleDeleteItem(item.id)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-4">
              <p className="text-muted-foreground">Alles is afgevinkt of je lijst is leeg!</p>
            </div>
          )}

          {/* Checked Items */}
          {sortedItems.checked.length > 0 && (
            <div className="mt-8 pt-6 border-t border-border/50">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-2">
                Afgevinkt ({sortedItems.checked.length})
              </h2>
              <div className="space-y-2 opacity-60">
                {sortedItems.checked.map(item => (
                  <div key={item.id} className="flex items-center gap-3 p-2 rounded-xl group hover:bg-muted/50 transition-colors">
                    <Checkbox 
                      checked={item.checked} 
                      onCheckedChange={(c) => handleToggleCheck(item.id, c === true)}
                      className="h-5 w-5 rounded border-muted-foreground data-[state=checked]:bg-muted-foreground data-[state=checked]:text-background"
                    />
                    <span className="flex-1 line-through text-muted-foreground text-sm">
                      {item.name}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100"
                      onClick={() => handleDeleteItem(item.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}