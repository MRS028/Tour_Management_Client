import { Link } from "react-router";
import { AlertTriangle, BedDouble, Bus, CheckCircle2, ChevronRight, FileClock, IdCard, Inbox, Star, Undo2, UserRound, Wallet, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAttention } from "@/api/admin";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  identity: IdCard,
  noGuide: UserRound,
  noVehicle: Bus,
  noHotel: BedDouble,
  inquiries: Inbox,
  reviews: Star,
  unpaid: Wallet,
  refunds: Undo2,
  contracts: FileClock,
};

/** Overview panel: the team's to-do list, built from live data. */
export function NeedsAttention() {
  const { data, isLoading } = useAttention();

  return (
    <Card className="rounded-xl shadow-none">
      <CardHeader>
        <CardTitle>Needs attention</CardTitle>
        <CardDescription>Things waiting on your team, most urgent first.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : !data?.length ? (
          <p className="flex items-center gap-2 rounded-xl bg-success/10 p-4 text-sm text-success">
            <CheckCircle2 className="size-4" /> All clear — nothing is waiting on the team.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {data.map((item) => {
              const Icon = ICONS[item.key] ?? AlertTriangle;
              const urgent = item.level === "urgent";
              return (
                <li key={item.key}>
                  <Link
                    to={item.link}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl border p-3 transition-colors hover:border-primary/40 hover:bg-muted/40",
                      urgent && "border-warning/40 bg-warning/5",
                    )}
                  >
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", urgent ? "bg-warning/15 text-warning" : "bg-muted text-muted-foreground")}>
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className="tabular text-lg font-semibold leading-none">{item.count}</span>
                        <span className="truncate text-sm font-medium">{item.title}</span>
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">{item.hint}</span>
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
