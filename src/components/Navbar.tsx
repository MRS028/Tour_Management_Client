import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BrandMark } from "@/components/dashboard/brand";
import { ModeToggle } from "./layout/ModeToggler";
import { publicNav } from "@/config/public-nav";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { UserMenu } from "./auth/user-menu";
import { NotificationBell } from "./notification-bell";

/** Pages whose hero is a full-bleed photo, so the navbar starts transparent. */
const OVERLAY_PAGES = ["/"];

export default function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overlay = OVERLAY_PAGES.includes(pathname) && !scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        overlay ? "bg-transparent text-white" : "border-b bg-background/85 text-foreground backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandMark />
          <span className="font-display text-[1.35rem] leading-none">TourPro</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {publicNav.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  overlay
                    ? isActive
                      ? "bg-white/15 text-white"
                      : "text-white/80 hover:text-white"
                    : isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground",
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <div className={cn(overlay && "[&_button]:border-white/25 [&_button]:bg-white/10 [&_button]:text-white")}>
            <ModeToggle variant="ghost" />
          </div>
          {user ? (
            <>
              <NotificationBell className={cn(overlay && "text-white hover:bg-white/10 hover:text-white")} />
              <UserMenu user={user} />
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className={cn("hidden sm:inline-flex", overlay && "text-white hover:bg-white/10 hover:text-white")}>
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild className={cn("hidden sm:inline-flex", overlay && "bg-white text-primary hover:bg-white/90")}>
                <Link to="/tours">Plan a trip</Link>
              </Button>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className={cn("md:hidden", overlay && "text-white hover:bg-white/10 hover:text-white")} aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <BrandMark /> TourPro
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {publicNav.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/"}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn("rounded-lg px-3 py-2.5 text-sm font-medium", isActive ? "bg-primary/10 text-primary" : "hover:bg-muted")
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-auto grid gap-2 border-t p-4">
                {!user && (
                  <Button asChild variant="outline" onClick={() => setOpen(false)}>
                    <Link to="/login">Sign in</Link>
                  </Button>
                )}
                <Button asChild onClick={() => setOpen(false)}>
                  <Link to="/tours">Plan a trip</Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
