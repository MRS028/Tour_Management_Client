import { Suspense } from "react";
import { Outlet, useLocation } from "react-router";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SiteHeader } from "@/components/dashboard/site-header";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { RequireAuth } from "@/components/auth/require-auth";
import { usePageMeta } from "@/hooks/usePageMeta";
import { findNavItem } from "@/config/navigation";

/** Dashboard shell: collapsible sidebar + sticky header + routed page. Admins only. */
export default function AdminLayout() {
  const { pathname } = useLocation();
  usePageMeta({ title: `${findNavItem(pathname)?.title ?? "Dashboard"} · Admin`, noindex: true });

  return (
    <RequireAuth roles={["ADMIN", "SUPER_ADMIN"]}>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <SiteHeader />
          <main className="flex-1 px-4 py-6 md:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-[1400px]">
              {/* key resets the fallback when navigating between lazy pages */}
              <Suspense key={pathname} fallback={<PageSkeleton />}>
                <Outlet />
              </Suspense>
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </RequireAuth>
  );
}
