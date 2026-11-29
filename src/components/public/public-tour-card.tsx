import { Link } from "react-router";
import { CalendarDays, Clock, MapPin, Star, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Tour } from "@/types/api";
import { formatBDT, formatShortDate } from "@/lib/format";
import { tourDays, tourImage } from "@/lib/tour";

/** Tour card for the public website — the whole card links to the tour page. */
export function PublicTourCard({ tour }: { tour: Tour }) {
  const days = tourDays(tour);
  return (
    <Link
      to={`/tours/${tour.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img src={tourImage(tour)} alt={tour.title} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
        {tour.tourType?.name && (
          <Badge className="absolute top-3 left-3 rounded-full border-0 bg-white/90 text-slate-900 backdrop-blur">{tour.tourType.name}</Badge>
        )}
        {tour.division?.name && (
          <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
            {tour.division.name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {tour.location ? (
            <span className="flex min-w-0 items-center gap-1">
              <MapPin className="size-3.5 shrink-0" /> <span className="truncate">{tour.location}</span>
            </span>
          ) : (
            <span />
          )}
          {!!tour.ratingCount && (
            <span className="flex shrink-0 items-center gap-1 font-medium text-foreground">
              <Star className="size-3.5 fill-warning text-warning" /> {tour.ratingAvg?.toFixed(1)}
              <span className="font-normal text-muted-foreground">({tour.ratingCount})</span>
            </span>
          )}
        </div>
        <h3 className="mt-1.5 text-lg leading-snug font-semibold transition-colors group-hover:text-primary">{tour.title}</h3>
        {tour.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{tour.description}</p>}
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" /> {days} {days === 1 ? "day" : "days"}
          </span>
          {tour.startDate && (
            <span className="flex items-center gap-1">
              <CalendarDays className="size-3.5" /> {formatShortDate(tour.startDate)}
            </span>
          )}
          {tour.maxGuest ? (
            <span className="flex items-center gap-1">
              <Users className="size-3.5" /> Max {tour.maxGuest}
            </span>
          ) : null}
        </div>
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <div className="text-xs text-muted-foreground">From</div>
            <div className="tabular text-xl font-semibold">
              {tour.costFrom ? formatBDT(tour.costFrom) : "—"}
              <span className="text-xs font-normal text-muted-foreground"> /person</span>
            </div>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            View tour
          </span>
        </div>
      </div>
    </Link>
  );
}

export function PublicTourCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-8 w-28" />
      </div>
    </div>
  );
}
