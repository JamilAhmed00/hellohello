import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "./pages/not-found";
import Home from "./pages/home";
import Flashcards from "./pages/flashcards";
import MCQTest from "./pages/mcq-test";
import Results from "./pages/results";
import Header from "@/components/layout/header";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/flashcards/:topicId">
        {(params) => <Flashcards topicId={params.topicId} />}
      </Route>
      <Route path="/test/:topicId">
        {(params) => <MCQTest topicId={params.topicId} />}
      </Route>
      <Route path="/results/:sessionId">
        {(params) => <Results sessionId={params.sessionId} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Header />
          <Router />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
