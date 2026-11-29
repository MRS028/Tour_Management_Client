import { Fragment, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Search } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ModeToggle } from "@/components/layout/ModeToggler";
import { NotificationBell } from "@/components/notification-bell";
import { CommandMenu } from "./command-menu";
import { UserMenuItems } from "./nav-user";
import { DASHBOARD_BASE, findNavItem } from "@/config/navigation";
import { useProfile } from "@/hooks/useProfile";
import { initials } from "@/lib/format";

function useBreadcrumbs() {
  const { pathname } = useLocation();
  const crumbs: { label: string; to?: string }[] = [{ label: "Dashboard", to: DASHBOARD_BASE }];
  const section = findNavItem(pathname);

  if (section && section.url !== DASHBOARD_BASE) {
    crumbs.push({ label: section.title, to: section.url });
    const rest = pathname.slice(section.url.length).split("/").filter(Boolean);
    if (rest.length) crumbs.push({ label: "Details" });
  } else {
    crumbs.push({ label: "Overview" });
  }
  return crumbs;
}

export function SiteHeader() {
  const crumbs = useBreadcrumbs();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const currentUser = useProfile();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 md:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />

      <Breadcrumb className="hidden sm:block">
        <BreadcrumbList>
          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1;
            return (
              <Fragment key={crumb.label}>
                <BreadcrumbItem>
                  {isLast || !crumb.to ? (
                    <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link to={crumb.to}>{crumb.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-1.5 md:gap-2">
        {/* Search opens the ⌘K command palette */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="hidden h-9 w-64 items-center gap-2 rounded-lg border bg-card px-3 text-sm text-muted-foreground shadow-xs transition-colors hover:bg-muted/60 md:flex lg:w-80"
        >
          <Search className="size-4" />
          <span className="flex-1 text-left">Search tours, bookings…</span>
          <kbd className="pointer-events-none hidden h-5 items-center gap-0.5 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium lg:inline-flex">
            Ctrl K
          </kbd>
        </button>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Search" onClick={() => setSearchOpen(true)}>
          <Search />
        </Button>

        <NotificationBell />
        <ModeToggle variant="ghost" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className="ml-1 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" aria-label="Account menu">
              <Avatar className="size-8">
                <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                <AvatarFallback>{initials(currentUser.name)}</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl">
            <UserMenuItems onLogout={() => navigate("/login")} />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <CommandMenu open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
