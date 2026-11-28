import { Link } from "react-router";
import { ArrowRight, CalendarDays, Users } from "lucide-react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { tours } from "@/data/tours";
import { formatShortDate, MOCK_TODAY as TODAY } from "@/lib/format";

export function UpcomingTours() {
  const upcoming = tours
    .filter((t) => t.startDate >= TODAY && t.status !== "Draft")
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 4);

  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Upcoming Tours</CardTitle>
        <CardDescription>Departures in the next few weeks</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/tours">
              All tours <ArrowRight />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        {upcoming.map((t) => {
          const fill = Math.round((t.seatsBooked / t.seatsTotal) * 100);
          return (
            <div key={t.id} className="flex gap-3 rounded-xl border p-2.5 transition-colors hover:bg-muted/40">
              <img src={t.image} alt={t.name} className="h-16 w-20 shrink-0 rounded-lg object-cover" loading="lazy" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{t.name}</div>
                <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="size-3" /> {formatShortDate(t.startDate)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="size-3" /> {t.seatsBooked}/{t.seatsTotal}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Progress value={fill} className="h-1.5" />
                  <span className="tabular w-9 shrink-0 text-right text-xs text-muted-foreground">{fill}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
