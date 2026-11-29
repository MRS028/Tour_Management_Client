import { Link, useLocation } from "react-router";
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
import { BrandMark } from "./brand";
import { NavUser } from "./nav-user";
import { findNavItem, navGroups, DASHBOARD_BASE } from "@/config/navigation";
import { useStats } from "@/api/users";
import { useAttention } from "@/api/admin";
import { useAuth } from "@/hooks/useAuth";

export function AppSidebar() {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const activeUrl = findNavItem(pathname)?.url;
  // live badge: bookings waiting for payment
  const { data: stats } = useStats();
  const { data: attention } = useAttention();
  const { user } = useAuth();
  const count = (key: string) => attention?.find((a) => a.key === key)?.count;
  const liveBadges: Record<string, number | undefined> = {
    [`${DASHBOARD_BASE}/bookings`]: stats?.bookings.byStatus.pending,
    [`${DASHBOARD_BASE}/verifications`]: count("identity"),
    [`${DASHBOARD_BASE}/inbox`]: count("inquiries"),
  };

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
                {group.items.filter((item) => !item.superAdminOnly || user?.role === "SUPER_ADMIN").map((item) => {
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
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
