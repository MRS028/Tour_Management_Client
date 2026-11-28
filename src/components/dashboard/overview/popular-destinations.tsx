import { Link } from "react-router";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { popularDestinations } from "@/data/analytics";
import { destinations } from "@/data/destinations";
import { cn } from "@/lib/utils";

export function PopularDestinations() {
  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Popular Destinations</CardTitle>
        <CardDescription>Share of bookings this month</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/destinations">
              View all <ArrowRight />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        {popularDestinations.map((item) => {
          const image = destinations.find((d) => d.name === item.name)?.image;
          const up = item.growth >= 0;
          return (
            <div key={item.name} className="flex items-center gap-3">
              <img src={image} alt={item.name} className="size-10 shrink-0 rounded-lg object-cover" loading="lazy" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium">
                    {item.name}
                    <span className="ml-1.5 font-normal text-muted-foreground">{item.country}</span>
                  </span>
                  <span className="tabular shrink-0 text-muted-foreground">{item.bookings}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={item.share * 100 * 4} className="h-1.5" />
                  <span className={cn("tabular flex w-14 shrink-0 items-center justify-end gap-0.5 text-xs font-medium", up ? "text-success" : "text-destructive")}>
                    {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                    {Math.abs(item.growth)}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
