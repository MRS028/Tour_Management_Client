import { NavLink, Outlet } from "react-router";
import { CalendarCheck, Compass, IdCard, LayoutDashboard, ShieldCheck, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/public/section-heading";
import { RequireAuth } from "@/components/auth/require-auth";
import { useAuth } from "@/hooks/useAuth";
import { isAdminRole } from "@/context/auth.context";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";

const NAV = [
  { to: "/account/bookings", label: "My bookings", icon: CalendarCheck },
  { to: "/account/profile", label: "Profile", icon: UserRound },
  { to: "/account/verification", label: "ID verification", icon: IdCard },
  { to: "/account/security", label: "Security", icon: ShieldCheck },
];

/** Signed-in traveler area (inside the public layout). */
export default function AccountLayout() {
  return (
    <RequireAuth>
      <AccountShell />
    </RequireAuth>
  );
}

function AccountShell() {
  usePageMeta({ title: "My account", noindex: true });
  const { user } = useAuth();
  if (!user) return null;
  const nav = user.role === "GUIDE" ? [{ to: "/account/guide-tours", label: "My tours (guide)", icon: Compass }, ...NAV] : NAV;

  return (
    <Container className="py-10 md:py-14">
      <div className="mb-8 flex flex-col gap-4 rounded-xl border bg-card p-6 sm:flex-row sm:items-center">
        <Avatar className="size-16 border-4 border-card">
          <AvatarImage src={user.picture} alt="" />
          <AvatarFallback className="bg-primary text-lg text-primary-foreground">{initials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-[2rem] leading-tight">Hi, {user.name.split(" ")[0]}</h1>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        {isAdminRole(user.role) && (
          <Button asChild variant="outline" className="bg-card">
            <NavLink to="/admin">
              <LayoutDashboard /> Admin dashboard
            </NavLink>
          </Button>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Account">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )
              }
            >
              <item.icon className="size-4" /> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </Container>
  );
}
