import { Link, useLocation } from "react-router";
import { Sparkles } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { BrandMark } from "./brand";
import { NavUser } from "./nav-user";
import { findNavItem, navGroups, DASHBOARD_BASE } from "@/config/navigation";
import { useStats } from "@/api/users";

export function AppSidebar() {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const activeUrl = findNavItem(pathname)?.url;
  // live badge: bookings waiting for payment
  const { data: stats } = useStats();
  const liveBadges: Record<string, number | undefined> = { [`${DASHBOARD_BASE}/bookings`]: stats?.bookings.byStatus.pending };

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="TourPro">
              <Link to={DASHBOARD_BASE}>
                <BrandMark />
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-display text-lg leading-none">TourPro</span>
                  <span className="truncate text-xs text-muted-foreground">Travel Operations</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = item.url === activeUrl;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.title}
                        className="relative data-[active=true]:font-medium data-[active=true]:before:absolute data-[active=true]:before:inset-y-1.5 data-[active=true]:before:-left-2 data-[active=true]:before:w-1 data-[active=true]:before:rounded-r-full data-[active=true]:before:bg-primary group-data-[collapsible=icon]:before:hidden"
                      >
                        <Link to={item.url} onClick={() => setOpenMobile(false)}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                      {liveBadges[item.url] ? (
                        <SidebarMenuBadge className="rounded-full bg-primary/10 text-primary">{liveBadges[item.url]}</SidebarMenuBadge>
                      ) : item.demo ? (
                        <SidebarMenuBadge className="rounded-full bg-muted text-[10px] font-normal text-muted-foreground">Demo</SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <div className="rounded-xl border bg-gradient-to-br from-primary/10 to-brand-accent/10 p-3 group-data-[collapsible=icon]:hidden">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="size-4 text-primary" />
            Upgrade to Pro
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Unlock multi-branch agencies and advanced reports.
          </p>
          <Button size="sm" className="mt-3 w-full">
            View plans
          </Button>
        </div>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
