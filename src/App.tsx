import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import type { ReactNode } from "react";
import { CookieConsent } from "@/components/CookieConsent";
import Index from "./pages/Index";
import Results from "./pages/Results";
import GoHostinger from "./pages/GoHostinger";
import NotFound from "./pages/NotFound";
import ToolPage from "@/components/pages/ToolPage";
import GuidePage from "@/components/pages/GuidePage";
import PolicyPage from "@/components/pages/PolicyPage";
import { TOOL_ROUTES, ARTICLE_ROUTES, POLICY_ROUTES } from "@/lib/seo/keywordMap";

const queryClient = new QueryClient();

// Route table without a router, so the prerender can wrap it in StaticRouter.
export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Index />} />
    <Route path="/results/:domain" element={<Results />} />
    <Route path="/go/hostinger" element={<GoHostinger />} />
    {TOOL_ROUTES.map((r) => (
      <Route key={r.path} path={r.path} element={<ToolPage route={r} />} />
    ))}
    {ARTICLE_ROUTES.map((r) => (
      <Route key={r.path} path={r.path} element={<GuidePage route={r} />} />
    ))}
    {POLICY_ROUTES.map((r) => (
      <Route key={r.path} path={r.path} element={<PolicyPage route={r} />} />
    ))}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

export const AppShell = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {children}
      <CookieConsent />
    </TooltipProvider>
  </QueryClientProvider>
);

const App = () => (
  <AppShell>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AppShell>
);

export default App;
