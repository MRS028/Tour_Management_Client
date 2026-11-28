import { Link } from "react-router";
import { CalendarDays, Clock, MapPin, Star, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { PublicTour } from "@/data/public-tours";
import { formatBDT, formatShortDate } from "@/lib/format";

/** Tour card for the public website — the whole card links to the tour page. */
export function PublicTourCard({ tour }: { tour: PublicTour }) {
  return (
    <Link
      to={`/tours/${tour.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img src={tour.images[0]} alt={tour.title} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <Badge className="absolute top-3 left-3 rounded-full border-0 bg-white/90 text-slate-900 backdrop-blur">{tour.category}</Badge>
        <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-xs font-medium text-white backdrop-blur">
          <Star className="size-3 fill-amber-400 text-amber-400" /> {tour.rating.toFixed(1)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3.5" /> {tour.location}
        </div>
        <h3 className="mt-1.5 text-lg leading-snug font-semibold transition-colors group-hover:text-primary">{tour.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{tour.description}</p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" /> {tour.days} {tour.days === 1 ? "day" : "days"}
          </span>
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3.5" /> {formatShortDate(tour.startDate)}
          </span>
          <span className="flex items-center gap-1">
            <Users className="size-3.5" /> Max {tour.maxGuest}
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <div className="text-xs text-muted-foreground">From</div>
            <div className="tabular text-xl font-semibold">
              {formatBDT(tour.price)}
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
