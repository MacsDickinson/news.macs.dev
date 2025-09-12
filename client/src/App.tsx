import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useOnboarding } from "@/hooks/useOnboarding";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Feed from "@/pages/feed";
import SavedArticles from "@/pages/saved-articles";
import Drafts from "@/pages/drafts";
import Sources from "@/pages/sources";
import { WeeklyRoundup } from "@/pages/weekly-roundup";
import Onboarding from "@/pages/onboarding";

function Router() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { needsOnboarding, isLoading: onboardingLoading } = useOnboarding();

  // Show loading state
  if (authLoading || (isAuthenticated && onboardingLoading)) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : needsOnboarding ? (
        <Route path="/" component={Onboarding} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/feed" component={Feed} />
          <Route path="/saved" component={SavedArticles} />
          <Route path="/drafts" component={Drafts} />
          <Route path="/sources" component={Sources} />
          <Route path="/weekly-roundup" component={WeeklyRoundup} />
          <Route path="/onboarding" component={Onboarding} />
        </>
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
