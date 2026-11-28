import { CalendarDays, Clock, MapPin, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TourActions, type TourActionHandlers } from "./tour-actions";
import type { Tour } from "@/data/tours";
import { formatCurrency, formatShortDate } from "@/lib/format";

export function seatsLeft(tour: Tour) {
  return tour.seatsTotal - tour.seatsBooked;
}

export function TourCard({ tour, actions }: { tour: Tour; actions: TourActionHandlers }) {
  const left = seatsLeft(tour);
  const fill = (tour.seatsBooked / tour.seatsTotal) * 100;

  return (
    <Card className="group gap-0 overflow-hidden rounded-2xl py-0 shadow-none transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <img
          src={tour.image}
          alt={tour.name}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <StatusBadge status={tour.status} className="border-transparent bg-background/90 backdrop-blur" />
          <TourActions {...actions} className="bg-background/80 text-foreground backdrop-blur hover:bg-background" />
        </div>
        <Badge className="absolute bottom-3 left-3 rounded-full border-0 bg-black/55 text-white backdrop-blur">{tour.category}</Badge>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <button type="button" onClick={actions.onView} className="text-left font-semibold leading-snug hover:text-primary">
            {tour.name}
          </button>
          {tour.reviews > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-sm">
              <Star className="size-3.5 fill-warning text-warning" />
              <span className="font-medium">{tour.rating.toFixed(1)}</span>
            </span>
          )}
        </div>
        <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5" /> {tour.destination}, {tour.country}
        </div>

        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" /> {tour.durationDays} days
          </span>
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3.5" /> {formatShortDate(tour.startDate)}
          </span>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Seats</span>
            <span className={left === 0 ? "font-medium text-warning" : "font-medium"}>
              {left === 0 ? "Fully booked" : `${left} of ${tour.seatsTotal} left`}
            </span>
          </div>
          <Progress value={fill} className="h-1.5" />
        </div>

        <div className="mt-4 flex items-end justify-between border-t pt-3">
          <div>
            <div className="text-xs text-muted-foreground">From</div>
            <div className="tabular text-lg font-semibold">
              {formatCurrency(tour.price)}
              <span className="text-xs font-normal text-muted-foreground"> /person</span>
            </div>
          </div>
          <span className="text-xs text-muted-foreground">{tour.id}</span>
        </div>
      </div>
    </Card>
  );
}
