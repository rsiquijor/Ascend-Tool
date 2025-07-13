import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/layout/layout";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Assess from "@/pages/assess";
import Strategize from "@/pages/strategize";
import Cascade from "@/pages/cascade";
import Execute from "@/pages/execute";
import Navigate from "@/pages/navigate";
import Deliver from "@/pages/deliver";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <Layout>
          <Route path="/" component={Home} />
          <Route path="/assess" component={Assess} />
          <Route path="/strategize" component={Strategize} />
          <Route path="/cascade" component={Cascade} />
          <Route path="/execute" component={Execute} />
          <Route path="/navigate" component={Navigate} />
          <Route path="/deliver" component={Deliver} />
          <Route path="/settings" component={Settings} />
        </Layout>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
