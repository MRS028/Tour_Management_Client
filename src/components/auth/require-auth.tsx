import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import type { Role } from "@/types/api";

interface RequireAuthProps {
  children: ReactNode;
  /** allowed roles; omit to allow any signed-in user */
  roles?: Role[];
}

/** Route guard: waits for the session check, sends guests to /login, blocks wrong roles. */
export function RequireAuth({ children, roles }: RequireAuthProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-7" />
        </span>
        <h1 className="text-xl font-semibold">You don't have access to this page</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This area is for {roles.map((r) => r.toLowerCase().replace("_", " ")).join(" / ")} accounts. You're signed in as {user.email}.
        </p>
        <Button asChild className="mt-2">
          <Link to="/">Back to home</Link>
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
