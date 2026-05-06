import { useState } from "react";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { nl } from "date-fns/locale";
import { ShoppingBasket, TrendingUp, Calendar, Hash, Tag, List as ListIcon, Clock, AlertTriangle, ArrowRight, UtensilsCrossed } from "lucide-react";
import { 
  useGetStatsOverview,
  getGetStatsOverviewQueryKey,
  useGetTopProducts,
  getGetTopProductsQueryKey,
  useGetAllProductStats,
  getGetAllProductStatsQueryKey,
  useGetCategoryStats,
  getGetCategoryStatsQueryKey,
  useGetWeekdayStats,
  getGetWeekdayStatsQueryKey,
  useGetNotRecentlyBought,
  getGetNotRecentlyBoughtQueryKey,
  useGetMealStats,
  getGetMealStatsQueryKey,
} from "@workspace/api-client-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function Stats() {
  const [, setLocation] = useLocation();

  const { data: overview } = useGetStatsOverview({ query: { queryKey: getGetStatsOverviewQueryKey() } });
  const { data: topProducts } = useGetTopProducts({ query: { queryKey: getGetTopProductsQueryKey() } });
  const { data: allProducts } = useGetAllProductStats({ query: { queryKey: getGetAllProductStatsQueryKey() } });
  const { data: categoryStats } = useGetCategoryStats({ query: { queryKey: getGetCategoryStatsQueryKey() } });
  const { data: weekdayStats } = useGetWeekdayStats({ query: { queryKey: getGetWeekdayStatsQueryKey() } });
  const { data: notRecentlyBought } = useGetNotRecentlyBought({ query: { queryKey: getGetNotRecentlyBoughtQueryKey() } });
  const { data: mealStats } = useGetMealStats({ query: { queryKey: getGetMealStatsQueryKey() } });

  const [isNotBoughtOpen, setIsNotBoughtOpen] = useState(false);

  return (
    <Layout>
      <header className="mb-6 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-3 rounded-2xl text-primary">
            <TrendingUp size={28} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Statistieken</h1>
        </div>

        <div className="flex p-1 bg-muted rounded-xl w-full max-w-md">
          <Button
            variant="ghost"
            className="flex-1 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={() => setLocation("/")}
          >
            Maaltijden
          </Button>
          <Button
            variant="ghost"
            className="flex-1 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={() => setLocation("/boodschappen")}
          >
            Boodschappen
          </Button>
          <Button
            variant="default"
            className="flex-1 rounded-lg shadow-sm"
          >
            Statistieken
          </Button>
        </div>
      </header>

      <Tabs defaultValue="overzicht" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8 rounded-xl h-12 bg-card">
          <TabsTrigger value="overzicht" className="rounded-lg h-10 data-[state=active]:shadow-sm">Overzicht</TabsTrigger>
          <TabsTrigger value="producten" className="rounded-lg h-10 data-[state=active]:shadow-sm">Alle Producten</TabsTrigger>
          <TabsTrigger value="gerechten" className="rounded-lg h-10 data-[state=active]:shadow-sm">Alle Gerechten</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overzicht" className="space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <ShoppingBasket size={16} />
                  <span className="text-sm font-medium">Gekochte items</span>
                </div>
                <div className="text-3xl font-bold">{overview?.totalChecked || 0}</div>
              </CardContent>
            </Card>
            
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Hash size={16} />
                  <span className="text-sm font-medium">Unieke producten</span>
                </div>
                <div className="text-3xl font-bold">{overview?.uniqueProducts || 0}</div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <TrendingUp size={16} />
                  <span className="text-sm font-medium">Gemiddeld per week</span>
                </div>
                <div className="text-3xl font-bold">{overview?.weeklyAverage?.toFixed(1) || 0}</div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <ListIcon size={16} />
                  <span className="text-sm font-medium">Aantal lijsten</span>
                </div>
                <div className="text-3xl font-bold">{overview?.totalLists || 0}</div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Tag size={16} />
                  <span className="text-sm font-medium">Favoriete categorie</span>
                </div>
                <div className="text-xl font-bold truncate" title={overview?.favoriteCategory || "Geen"}>
                  {overview?.favoriteCategory || "Geen"}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Calendar size={16} />
                  <span className="text-sm font-medium">Laatste aankoop</span>
                </div>
                <div className="text-xl font-bold">
                  {overview?.lastShoppingDate ? format(new Date(overview.lastShoppingDate), "d MMM yyyy", { locale: nl }) : "Nooit"}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <UtensilsCrossed size={16} />
                  <span className="text-sm font-medium">Favoriet gerecht</span>
                </div>
                <div className="text-xl font-bold truncate" title={overview?.favoriteMeal || "Geen"}>
                  {overview?.favoriteMeal || "Geen"}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top 5 Products */}
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Top 5 Meest Gekocht</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topProducts?.slice(0, 5).map((product, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                          {index + 1}
                        </div>
                        <div className="truncate">
                          <p className="font-medium truncate">{product.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{product.categoryName || "Geen categorie"}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="shrink-0">{product.count}x</Badge>
                    </div>
                  ))}
                  {(!topProducts || topProducts.length === 0) && (
                    <p className="text-muted-foreground text-sm py-4 text-center">Nog geen data beschikbaar</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Weekday Distribution Chart */}
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Boodschappen per dag</CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                {weekdayStats && weekdayStats.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weekdayStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip 
                        cursor={{ fill: 'hsl(var(--muted))' }}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }}
                      />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Aantal" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Geen data beschikbaar</div>
                )}
              </CardContent>
            </Card>

            {/* Category Breakdown Chart */}
            <Card className="rounded-2xl border-0 shadow-sm lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Categorie verdeling</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {categoryStats && categoryStats.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryStats}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="count"
                      >
                        {categoryStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }}
                        formatter={(value, name, props) => [`${value} items (${props.payload.percentage}%)`, name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Geen data beschikbaar</div>
                )}
                {categoryStats && categoryStats.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-3 mt-2">
                    {categoryStats.map((entry, index) => (
                      <div key={`legend-${index}`} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span>{entry.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Lang niet gekocht section */}
          <Collapsible open={isNotBoughtOpen} onOpenChange={setIsNotBoughtOpen} className="mt-8">
            <CollapsibleTrigger asChild>
              <Button variant="outline" className="w-full justify-between rounded-xl h-14 bg-card border-0 shadow-sm hover:bg-card hover:shadow-md transition-all">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="text-amber-500" size={20} />
                  <span className="font-semibold text-base">Lang niet gekocht (14+ dagen)</span>
                  <Badge variant="secondary" className="ml-2">{notRecentlyBought?.length || 0}</Badge>
                </div>
                <ArrowRight className={`transition-transform duration-200 ${isNotBoughtOpen ? 'rotate-90' : ''}`} size={20} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4 space-y-3">
              {notRecentlyBought && notRecentlyBought.length > 0 ? (
                notRecentlyBought.map((product, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-card rounded-xl shadow-sm gap-2">
                    <div>
                      <p className="font-medium text-foreground">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.categoryName || "Geen categorie"}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground shrink-0">
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} />
                        <span>{product.daysSince} dagen geleden</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4 bg-card rounded-xl text-sm">Geen producten gevonden die langer dan 14 dagen niet zijn gekocht.</p>
              )}
            </CollapsibleContent>
          </Collapsible>
        </TabsContent>
        
        <TabsContent value="producten" className="space-y-4">
          <Card className="rounded-2xl border-0 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase font-medium">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-xl">Product</th>
                    <th className="px-4 py-3">Categorie</th>
                    <th className="px-4 py-3">Aantal</th>
                    <th className="px-4 py-3">Laatste aankoop</th>
                    <th className="px-4 py-3 rounded-tr-xl">Lijsten</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {allProducts && allProducts.length > 0 ? (
                    allProducts.map((product, idx) => (
                      <tr key={idx} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-medium">{product.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{product.categoryName || "-"}</td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary">{product.count}x</Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {format(new Date(product.lastCheckedAt), "d MMM yyyy", { locale: nl })}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 text-muted-foreground truncate max-w-[150px]" title={product.lists.join(", ")}>
                            <ListIcon size={14} />
                            <span className="truncate">{product.lists.length}</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                        Geen producten gevonden.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="gerechten" className="space-y-4">
          <Card className="rounded-2xl border-0 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase font-medium">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-xl">Gerecht</th>
                    <th className="px-4 py-3">Aantal keer gekookt</th>
                    <th className="px-4 py-3 rounded-tr-xl">Laatste keer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {mealStats && mealStats.length > 0 ? (
                    mealStats.map((meal, idx) => (
                      <tr key={idx} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-medium">{meal.name}</td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary">{meal.count}x</Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {format(new Date(meal.lastCookedAt), "d MMM yyyy", { locale: nl })}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        Nog geen gerechten gekookt. Vink een gerecht af in "Wat schaft de pot?" om het hier te zien.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}
