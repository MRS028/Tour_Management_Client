import { Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TourActions, type TourActionHandlers } from "./tour-actions";
import type { Tour } from "@/data/tours";
import { formatCurrency, formatShortDate } from "@/lib/format";

interface TourListProps {
  tours: Tour[];
  actionsFor: (tour: Tour) => TourActionHandlers;
}

/** Compact list view of tours (table on desktop, scrolls on mobile). */
export function TourList({ tours, actionsFor }: TourListProps) {
  return (
    <Card className="overflow-hidden rounded-2xl py-0 shadow-none">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="pl-4">Tour</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Start</TableHead>
            <TableHead className="w-40">Seats</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {tours.map((tour) => {
            const actions = actionsFor(tour);
            return (
              <TableRow key={tour.id}>
                <TableCell className="pl-4">
                  <div className="flex items-center gap-3">
                    <img src={tour.image} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" loading="lazy" />
                    <div className="min-w-0">
                      <button type="button" onClick={actions.onView} className="block max-w-56 truncate text-left font-medium hover:text-primary">
                        {tour.name}
                      </button>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {tour.destination}, {tour.country}
                        {tour.reviews > 0 && (
                          <span className="flex items-center gap-0.5">
                            <Star className="size-3 fill-warning text-warning" /> {tour.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{tour.category}</TableCell>
                <TableCell className="text-muted-foreground">{tour.durationDays} days</TableCell>
                <TableCell className="text-muted-foreground">{formatShortDate(tour.startDate)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress value={(tour.seatsBooked / tour.seatsTotal) * 100} className="h-1.5" />
                    <span className="tabular w-12 shrink-0 text-xs text-muted-foreground">
                      {tour.seatsBooked}/{tour.seatsTotal}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="tabular font-medium">{formatCurrency(tour.price)}</TableCell>
                <TableCell>
                  <StatusBadge status={tour.status} />
                </TableCell>
                <TableCell>
                  <TourActions {...actions} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
