import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppLayout } from "./components/AppLayout";
import Home from "./pages/Home";
import { lazy, Suspense, useState } from "react";

const Analytics = lazy(() => import("./pages/Analytics"));
const GameGenerator = lazy(() => import("./pages/GameGenerator"));
const Profile = lazy(() => import("./pages/Profile"));
const Settings = lazy(() => import("./pages/Settings"));
const BrainMetrics = lazy(() => import("./pages/BrainMetrics"));
const AdminWebhooks = lazy(() => import("./pages/AdminWebhooks"));
const AIBrainPage = lazy(() => import("./pages/AIBrainPage"));
const BrainChatPage = lazy(() => import("./pages/BrainChatPage"));
const AnalysisPage = lazy(() => import("./pages/AnalysisPage").then(m => ({ default: m.AnalysisPage })));
const AIAutoImprovementDashboard = lazy(() => import("./pages/AIAutoImprovementDashboard"));
const AIInsightsPage = lazy(() => import("./pages/AIInsightsPage"));
const AIAnalysisDashboard = lazy(() => import("./pages/AIAnalysisDashboard").then(m => ({ default: m.AIAnalysisDashboard })));

const LoadingFallback = () => (
  <div className="min-h-screen bg-black flex items-center justify-center">
    <div className="text-white text-center">
      <div className="animate-spin mb-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto" />
      </div>
      <p>Carregando...</p>
    </div>
  </div>
);

function Router({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  const [location] = useLocation();
  
  // Páginas que não usam layout
  const noLayoutPages = ['/404'];
  const shouldShowLayout = !noLayoutPages.includes(location);

  const content = (
    <Switch>
      <Route path="/" component={Home} />
      <Route
        path="/analytics"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <Analytics />
          </Suspense>
        )}
      />
      <Route
        path="/games"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <GameGenerator />
          </Suspense>
        )}
      />
      <Route
        path="/profile"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <Profile />
          </Suspense>
        )}
      />
      <Route
        path="/settings"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <Settings />
          </Suspense>
        )}
      />
      <Route
        path="/brain-metrics"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <BrainMetrics />
          </Suspense>
        )}
      />
      <Route
        path="/admin/webhooks"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <AdminWebhooks />
          </Suspense>
        )}
      />
      <Route
        path="/ai-brain"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <AIBrainPage />
          </Suspense>
        )}
      />
      <Route
        path="/brain"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <BrainChatPage />
          </Suspense>
        )}
      />
      <Route
        path="/analysis"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <AnalysisPage />
          </Suspense>
        )}
      />
      <Route
        path="/ai-improvements"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <AIAutoImprovementDashboard />
          </Suspense>
        )}
      />
      <Route
        path="/ai-insights"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <AIInsightsPage />
          </Suspense>
        )}
      />
      <Route
        path="/ai-analysis"
        component={() => (
          <Suspense fallback={<LoadingFallback />}>
            <AIAnalysisDashboard />
          </Suspense>
        )}
      />
      <Route path="*" component={NotFound} />
    </Switch>
  );

  if (!shouldShowLayout) {
    return content;
  }

  return (
    <AppLayout activeTab={activeTab} onTabChange={onTabChange}>
      {content}
    </AppLayout>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState('home');

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    // Navigate based on tab
    const routes: Record<string, string> = {
      home: '/',
      strategies: '/games',
      analytics: '/analytics',
      brain: '/brain',
      settings: '/settings',
    };
    const path = routes[tab] || '/';
    window.location.pathname = path;
  };

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router activeTab={activeTab} onTabChange={handleTabChange} />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
