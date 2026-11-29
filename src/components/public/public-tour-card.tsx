import { Link } from "react-router";
import { Star } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Tour } from "@/types/api";
import { formatBDT, formatShortDate } from "@/lib/format";
import { tourDays, tourImage } from "@/lib/tour";

/** Tour card for the public website: photo, then an unboxed caption. The whole card links to the tour. */
export function PublicTourCard({ tour }: { tour: Tour }) {
  const days = tourDays(tour);
  const facts = [
    `${days} ${days === 1 ? "day" : "days"}`,
    tour.startDate ? `from ${formatShortDate(tour.startDate)}` : null,
    tour.maxGuest ? `group of ${tour.maxGuest}` : null,
  ].filter(Boolean);

  return (
    <Link to={`/tours/${tour.slug}`} className="group flex flex-col rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
        <img src={tourImage(tour)} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        {tour.tourType?.name && (
          <span className="absolute top-3 left-3 rounded-full bg-card/95 px-2.5 py-1 text-xs font-medium text-card-foreground">{tour.tourType.name}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
          <span className="truncate">{[tour.location?.split(",")[0], tour.division?.name].filter(Boolean).join(", ")}</span>
          {!!tour.ratingCount && (
            <span className="flex shrink-0 items-center gap-1 text-foreground">
              <Star className="size-3.5 fill-warning text-warning" /> {tour.ratingAvg?.toFixed(1)}
              <span className="text-muted-foreground">({tour.ratingCount})</span>
            </span>
          )}
        </div>
        <h3 className="mt-1.5 font-display text-[1.5rem] leading-tight text-balance decoration-primary/40 underline-offset-4 group-hover:underline">{tour.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{facts.join(", ")}</p>
        <p className="mt-auto pt-3">
          {tour.costFrom ? (
            <>
              <span className="tabular text-lg font-semibold">{formatBDT(tour.costFrom)}</span>
              <span className="text-sm text-muted-foreground"> per person</span>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">Price coming soon</span>
          )}
        </p>
      </div>
    </Link>
  );
}

export function PublicTourCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[4/3] rounded-xl" />
      <div className="space-y-2.5 pt-4">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-5 w-28" />
      </div>
    </div>
  );
}
