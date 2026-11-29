import { Link, useParams } from "react-router";
import { BedDouble, Bus, Check, ChevronRight, Star, Clock, MapPin, Navigation, UserRound, Users, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Container, SectionHeading } from "@/components/public/section-heading";
import { PublicTourCard } from "@/components/public/public-tour-card";
import { BookingPanel } from "@/components/public/booking-panel";
import { MobileBookBar } from "@/components/public/mobile-book-bar";
import { QueryError } from "@/components/public/query-state";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Rating } from "@/components/dashboard/rating";
import { TourReviews } from "@/components/reviews/tour-reviews";
import { useTour, useTours } from "@/api/tours";
import { isUpcoming, tourDays, tourImage } from "@/lib/tour";
import { initials } from "@/lib/format";
import { usePageMeta } from "@/hooks/usePageMeta";

export default function TourDetail() {
  const { slug } = useParams();
  const { data: tour, isLoading, isError, error, refetch } = useTour(slug);
  const related = useTours({ division: tour?.division?._id, limit: 4, sort: "startDate" }, { enabled: !!tour?.division?._id });

  // title, link preview and schema.org data for search engines (called before any early return)
  usePageMeta({
    title: tour?.title ?? (isLoading ? "Tour" : "Tour not found"),
    description: tour?.description ? `${tour.description.slice(0, 155).trim()}${tour.description.length > 155 ? "…" : ""}` : undefined,
    image: tour ? tourImage(tour) : undefined,
    noindex: !isLoading && !tour,
    jsonLd: tour
      ? {
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: tour.title,
          description: tour.description,
          image: tour.images?.length ? tour.images : [tourImage(tour)],
          url: window.location.origin + `/tours/${tour.slug}`,
          touristType: tour.tourType?.name,
          ...(tour.startDate && { startDate: tour.startDate }),
          ...(tour.endDate && { endDate: tour.endDate }),
          ...(tour.ratingCount && { aggregateRating: { "@type": "AggregateRating", ratingValue: tour.ratingAvg, reviewCount: tour.ratingCount } }),
          ...(tour.costFrom && {
            offers: {
              "@type": "Offer",
              price: tour.costFrom,
              priceCurrency: "BDT",
              availability: tour.seatsLeft === 0 ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
              url: window.location.origin + `/tours/${tour.slug}`,
            },
          }),
        }
      : undefined,
  });

  if (isLoading) {
    return (
      <Container className="space-y-6 pt-6 pb-16">
        <Skeleton className="h-4 w-60" />
        <Skeleton className="h-[460px] rounded-xl" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-24" />
      </Container>
    );
  }

  if (isError || !tour) {
    const notFound = (error as { status?: number } | null)?.status === 404;
    return (
      <Container className="py-20">
        {notFound ? (
          <EmptyState
            title="Tour not found"
            description="This tour may have ended or the link is incorrect."
            action={
              <Button asChild>
                <Link to="/tours">Browse all tours</Link>
              </Button>
            }
          />
        ) : (
          <QueryError error={error} onRetry={() => refetch()} />
        )}
      </Container>
    );
  }

  const days = tourDays(tour);
  const gallery = tour.images.length ? tour.images : [tourImage(tour)];
  const others = related.data?.data.filter((t) => t._id !== tour._id).slice(0, 3) ?? [];

  const facts = [
    { icon: Clock, label: "Duration", value: `${days} ${days === 1 ? "day" : "days"}` },
    { icon: Users, label: "Group size", value: tour.maxGuest ? `Up to ${tour.maxGuest}` : "Flexible" },
    { icon: UserRound, label: "Minimum age", value: tour.minAge ? `${tour.minAge}+ years` : "All ages" },
    { icon: Navigation, label: "Departs from", value: tour.departureLocation ?? "Dhaka" },
  ];

  return (
    <>
      <Container className="pt-6 pb-16">
        <nav className="mb-4 flex items-center gap-1 text-sm text-muted-foreground" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="size-3.5" />
          <Link to="/tours" className="hover:text-foreground">Tours</Link>
          <ChevronRight className="size-3.5" />
          <span className="truncate text-foreground">{tour.title}</span>
        </nav>

        {/* Gallery */}
        <div className={`grid gap-3 overflow-hidden rounded-xl md:h-[460px] ${gallery.length > 1 ? "md:grid-cols-3 md:grid-rows-2" : ""}`}>
          <img src={gallery[0]} alt={tour.title} className="aspect-[16/10] size-full object-cover md:col-span-2 md:row-span-2 md:aspect-auto" />
          {gallery.slice(1, 3).map((src) => (
            <img key={src} src={src} alt="" loading="lazy" className="hidden size-full object-cover md:block" />
          ))}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {tour.tourType?.name && <Badge variant="secondary" className="rounded-full">{tour.tourType.name}</Badge>}
              {tour.division?.name && (
                <Badge variant="outline" className="rounded-full">
                  <Link to={`/tours?division=${tour.division._id}`}>{tour.division.name} division</Link>
                </Badge>
              )}
            </div>
            <h1 className="mt-4 font-display text-[2.4rem] leading-[1.08] text-balance md:text-[3.2rem]">{tour.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {!!tour.ratingCount && (
                <a href="#reviews" className="flex items-center gap-1.5 hover:text-foreground">
                  <Rating value={tour.ratingAvg ?? 0} />
                  <span>
                    ({tour.ratingCount} review{tour.ratingCount > 1 && "s"})
                  </span>
                </a>
              )}
              {tour.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="size-4" /> {tour.location}
                </span>
              )}
            </div>

            <dl className="mt-7 grid grid-cols-2 border-y md:grid-cols-4 md:divide-x">
              {facts.map((f) => (
                <div key={f.label} className="flex gap-3 py-4 md:px-5 md:first:pl-0">
                  <f.icon className="mt-0.5 size-4.5 shrink-0 text-primary" />
                  <div>
                    <dt className="text-xs text-muted-foreground">{f.label}</dt>
                    <dd className="text-sm font-medium">{f.value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            {!!tour.guides?.length && (
              <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
                <span className="text-sm text-muted-foreground">Your guide{tour.guides.length > 1 ? "s" : ""}</span>
                {tour.guides.map((g) => (
                  <span key={g._id} className="flex items-center gap-2 text-sm font-medium">
                    <Avatar className="size-8">
                      <AvatarImage src={g.picture} alt="" />
                      <AvatarFallback className="text-xs">{initials(g.name)}</AvatarFallback>
                    </Avatar>
                    {g.name}
                  </span>
                ))}
              </div>
            )}

            {(!!tour.stays?.length || !!tour.transport?.length) && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {!!tour.stays?.length && (
                  <div className="rounded-xl border bg-card p-4">
                    <h2 className="flex items-center gap-2 text-sm font-semibold"><BedDouble className="size-4 text-primary" /> Where you'll stay</h2>
                    <ul className="mt-3 space-y-2.5">
                      {tour.stays.map((h) => (
                        <li key={h._id}>
                          <div className="flex items-center gap-2 font-medium">
                            {h.name}
                            <span className="flex" aria-label={`${h.stars} stars`}>{Array.from({ length: h.stars }).map((_, i) => <Star key={i} className="size-3 fill-warning text-warning" />)}</span>
                          </div>
                          <div className="text-sm text-muted-foreground">{h.location}{h.amenities?.length ? `, ${h.amenities.slice(0, 3).join(", ").toLowerCase()}` : ""}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {!!tour.transport?.length && (
                  <div className="rounded-xl border bg-card p-4">
                    <h2 className="flex items-center gap-2 text-sm font-semibold"><Bus className="size-4 text-primary" /> How you'll travel</h2>
                    <p className="mt-3 text-sm text-muted-foreground">{tour.transport.join(", ")}, with a driver who does this route every week.</p>
                  </div>
                )}
              </div>
            )}

            <Tabs defaultValue="overview" className="mt-8">
              {/* full width with equal tabs on phones, so the three labels always fit */}
              <TabsList className="w-full sm:w-fit">
                <TabsTrigger value="overview" className="px-2 text-[13px] sm:px-4 sm:text-sm">Overview</TabsTrigger>
                <TabsTrigger value="itinerary" className="px-2 text-[13px] sm:px-4 sm:text-sm" disabled={!tour.tourPlan?.length}>Itinerary</TabsTrigger>
                <TabsTrigger value="included" className="px-2 text-[13px] sm:px-4 sm:text-sm">What's included</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6 space-y-6">
                <p className="leading-relaxed text-pretty text-muted-foreground">{tour.description ?? "Details coming soon."}</p>
                {(tour.departureLocation || tour.arrivalLocation) && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {tour.departureLocation && (
                      <div className="rounded-xl border p-4 text-sm">
                        <div className="text-xs text-muted-foreground">Departure point</div>
                        <div className="font-medium">{tour.departureLocation}</div>
                      </div>
                    )}
                    {tour.arrivalLocation && (
                      <div className="rounded-xl border p-4 text-sm">
                        <div className="text-xs text-muted-foreground">Destination</div>
                        <div className="font-medium">{tour.arrivalLocation}</div>
                      </div>
                    )}
                  </div>
                )}
                {!!tour.amenities?.length && (
                  <div>
                    <h3 className="mb-3 font-semibold">Amenities</h3>
                    <div className="flex flex-wrap gap-2">
                      {tour.amenities.map((a) => (
                        <span key={a} className="rounded-full border bg-card px-3 py-1 text-sm">{a}</span>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="itinerary" className="mt-6">
                <ol className="relative space-y-6 border-l-2 border-dashed pl-8">
                  {tour.tourPlan?.map((step, i) => {
                    // "Day 1: …" → heading + text; plain text → "Day N"
                    const m = step.match(/^((?:Day \d+|Morning|Midday|Afternoon|Evening)):\s*(.*)$/i);
                    return (
                      <li key={`${i}-${step}`} className="relative">
                        <span className="absolute top-0 -left-[45px] flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-4 ring-background">
                          {i + 1}
                        </span>
                        <h4 className="font-semibold">{m ? m[1] : days === 1 ? `Stop ${i + 1}` : `Day ${i + 1}`}</h4>
                        <p className="mt-1 text-sm text-muted-foreground">{m ? m[2] : step}</p>
                      </li>
                    );
                  })}
                </ol>
              </TabsContent>

              <TabsContent value="included" className="mt-6 grid gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border bg-card p-5">
                  <h3 className="mb-3 font-semibold">Included</h3>
                  <ul className="space-y-2 text-sm">
                    {(tour.included?.length ? tour.included : ["Ask us for details"]).map((i) => (
                      <li key={i} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" /> {i}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border bg-card p-5">
                  <h3 className="mb-3 font-semibold">Not included</h3>
                  <ul className="space-y-2 text-sm">
                    {(tour.excluded?.length ? tour.excluded : ["Personal expenses"]).map((i) => (
                      <li key={i} className="flex gap-2 text-muted-foreground">
                        <X className="mt-0.5 size-4 shrink-0 text-destructive" /> {i}
                      </li>
                    ))}
                  </ul>
                </div>
              </TabsContent>
            </Tabs>

            <TourReviews tourId={tour._id} tourTitle={tour.title} />
          </div>

          <aside id="book" className="scroll-mt-20">
            {/* keyed so the traveler count resets when moving to another tour */}
            <BookingPanel key={tour._id} tour={tour} />
          </aside>
          {!!tour.costFrom && isUpcoming(tour) && tour.seatsLeft !== 0 && <MobileBookBar targetId="book" price={tour.costFrom} />}
        </div>
      </Container>

      {others.length > 0 && (
        <section className="border-t bg-muted/40 py-16">
          <Container>
            <SectionHeading title={`More in ${tour.division.name}`} />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((t) => (
                <PublicTourCard key={t._id} tour={t} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
