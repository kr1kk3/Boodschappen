import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import ListPage from "@/pages/list";
import Stats from "@/pages/stats";
import Maaltijden from "@/pages/maaltijden";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Maaltijden} />
      <Route path="/boodschappen" component={Home} />
      <Route path="/statistieken" component={Stats} />
      <Route path="/lists/:id" component={ListPage} />
      <Route path="/maaltijden" component={Maaltijden} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;