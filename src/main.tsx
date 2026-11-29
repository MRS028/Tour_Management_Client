import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/onest";
import "@fontsource-variable/noto-sans-bengali";
import "@fontsource/gloock/400.css";
import "./index.css";
import { RouterProvider } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router } from "./routes/index.ts";
import { ThemeProvider } from "./providers/theme.provider.tsx";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import { Toaster } from "./components/ui/sonner.tsx";
import { AuthProvider } from "./providers/auth.provider.tsx";
import { RealtimeBridge } from "./components/realtime-bridge.tsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      refetchOnWindowFocus: false,
      // don't hammer the API on auth/permission/not-found errors
      retry: (count, error) => {
        const status = (error as { status?: number }).status ?? 0;
        return status >= 500 || status === 0 ? count < 2 : false;
      },
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
        <AuthProvider>
          <RealtimeBridge />
          <TooltipProvider delayDuration={150}>
            <RouterProvider router={router} />
            <Toaster position="bottom-right" richColors closeButton />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>
);
