import { Link } from "react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/public/section-heading";
import { PageHero } from "@/components/public/page-hero";
import { QueryError } from "@/components/public/query-state";
import { useDivisions } from "@/api/divisions";
import { useTours } from "@/api/tours";
import { photo, PHOTOS } from "@/data/images";
import { formatBDT } from "@/lib/format";
import { tourDays, tourImage } from "@/lib/tour";
import { usePageMeta } from "@/hooks/usePageMeta";

export default function PublicDestinations() {
  usePageMeta({ title: "Destinations", description: "Explore Bangladesh by division — from Cox's Bazar and Sajek in Chattogram to Sylhet's tea gardens and the Sundarbans in Khulna." });
  const divisions = useDivisions();
  // one request for all tours, grouped by division below
  const tours = useTours({ limit: 200, sort: "startDate", fields: "title,slug,thumbnail,images,location,startDate,endDate,tourPlan,division,costFrom" });

  const list = [...(divisions.data?.data ?? [])].sort((a, b) => (b.tourCount ?? 0) - (a.tourCount ?? 0));
  const toursOf = (id: string) => tours.data?.data.filter((t) => t.division?._id === id) ?? [];

  return (
    <>
      <PageHero
        eyebrow="Destinations"
        title="Explore Bangladesh, one division at a time"
        description="Golden beaches in the south, tea gardens in the north-east, mangroves in the west — here is where we travel."
        image={photo(PHOTOS.greenHills, 1800)}
      />

      <Container className="space-y-8 py-14 md:py-20">
        {divisions.isError && <QueryError error={divisions.error} onRetry={() => divisions.refetch()} />}
        {divisions.isLoading &&
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}

        {list.map((division, i) => {
          const items = toursOf(division._id);
          return (
            <article key={division._id} className="grid overflow-hidden rounded-3xl border bg-card md:grid-cols-2">
              <div className={`relative min-h-64 overflow-hidden bg-muted ${i % 2 === 1 ? "md:order-2" : ""}`}>
                <img src={division.thumbnail} alt={division.name} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 hover:scale-105" />
              </div>
              <div className="flex flex-col p-6 md:p-10">
                <p className="text-sm font-semibold tracking-wide text-primary uppercase">{division.name} division</p>
                {division.description && <h2 className="mt-2 text-xl font-semibold tracking-tight text-pretty md:text-2xl">{division.description}</h2>}
                <p className="mt-2 text-sm text-muted-foreground">
                  {division.tourCount ?? 0} {division.tourCount === 1 ? "tour" : "tours"}
                  {division.minPrice ? (
                    <>
                      {" "}· from <span className="font-medium text-foreground">{formatBDT(division.minPrice)}</span> per person
                    </>
                  ) : null}
                </p>

                {tours.isLoading ? (
                  <div className="mt-6 space-y-2">
                    <Skeleton className="h-16 rounded-xl" />
                    <Skeleton className="h-16 rounded-xl" />
                  </div>
                ) : items.length === 0 ? (
                  <p className="mt-6 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">New tours coming soon.</p>
                ) : (
                  <ul className="mt-6 space-y-2">
                    {items.slice(0, 5).map((t) => {
                      const days = tourDays(t);
                      return (
                        <li key={t._id}>
                          <Link
                            to={`/tours/${t.slug}`}
                            className="group flex items-center gap-3 rounded-xl border p-2.5 transition-colors hover:border-primary/40 hover:bg-primary/5"
                          >
                            <img src={tourImage(t)} alt="" loading="lazy" className="size-12 shrink-0 rounded-lg object-cover" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-medium">{t.title}</div>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <MapPin className="size-3" /> {t.location ?? division.name} · {days} {days === 1 ? "day" : "days"}
                              </div>
                            </div>
                            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <Button asChild variant="outline" className="mt-6 self-start">
                  <Link to={`/tours?division=${division._id}`}>
                    See all {division.name} tours <ArrowRight />
                  </Link>
                </Button>
              </div>
            </article>
          );
        })}
      </Container>
    </>
  );
}
