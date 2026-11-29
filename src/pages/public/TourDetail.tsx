import { useState } from "react";
import { Link, useParams } from "react-router";
import {
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Container, SectionHeading } from "@/components/public/section-heading";
import { PublicTourCard } from "@/components/public/public-tour-card";
import { BookingDialog } from "@/components/public/booking-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { publicTours } from "@/data/public-tours";
import { formatBDT, formatDate } from "@/lib/format";

const SERVICE_FEE_RATE = 0.03;

const addDays = (iso: string, days: number) => {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

/** Keyed by slug so date/traveler state resets when moving to a related tour. */
export default function TourDetail() {
  const { slug } = useParams();
  return <TourDetailView key={slug} slug={slug} />;
}

function TourDetailView({ slug }: { slug?: string }) {
  const tour = publicTours.find((t) => t.slug === slug);
  const [date, setDate] = useState(tour?.startDate ?? "");
  const [travelers, setTravelers] = useState(2);
  const [bookingOpen, setBookingOpen] = useState(false);

  if (!tour) {
    return (
      <Container className="py-20">
        <EmptyState
          title="Tour not found"
          description="This tour may have ended or the link is incorrect."
          action={
            <Button asChild>
              <Link to="/tours">Browse all tours</Link>
            </Button>
          }
        />
      </Container>
    );
  }

  // three upcoming departures, two weeks apart
  const departures = [0, 14, 28].map((d) => addDays(tour.startDate, d));
  const maxTravelers = Math.min(tour.maxGuest, 10);
  const subtotal = tour.price * travelers;
  const fee = Math.round(subtotal * SERVICE_FEE_RATE);
  const total = subtotal + fee;
  const related = publicTours.filter((t) => t.slug !== tour.slug && (t.category === tour.category || t.division === tour.division)).slice(0, 3);

  const facts = [
    { icon: Clock, label: "Duration", value: `${tour.days} ${tour.days === 1 ? "day" : "days"}` },
    { icon: Users, label: "Group size", value: `Up to ${tour.maxGuest}` },
    { icon: UserRound, label: "Minimum age", value: tour.minAge ? `${tour.minAge}+ years` : "All ages" },
    { icon: MapPin, label: "Departs from", value: tour.departure },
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
        <div className="grid gap-3 overflow-hidden rounded-3xl md:h-[460px] md:grid-cols-3 md:grid-rows-2">
          <img src={tour.images[0]} alt={tour.title} className="aspect-[16/10] size-full object-cover md:col-span-2 md:row-span-2 md:aspect-auto" />
          {tour.images.slice(1, 3).map((src) => (
            <img key={src} src={src} alt="" loading="lazy" className="hidden size-full object-cover md:block" />
          ))}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="rounded-full">{tour.category}</Badge>
              <Badge variant="outline" className="rounded-full">{tour.division} division</Badge>
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance md:text-4xl">{tour.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                <span className="font-medium text-foreground">{tour.rating.toFixed(1)}</span> ({tour.reviews} reviews)
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="size-4" /> {tour.location}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="rounded-2xl border bg-card p-4">
                  <f.icon className="size-5 text-primary" />
                  <div className="mt-2 text-xs text-muted-foreground">{f.label}</div>
                  <div className="text-sm font-medium">{f.value}</div>
                </div>
              ))}
            </div>

            <Tabs defaultValue="overview" className="mt-8">
              <TabsList>
                <TabsTrigger value="overview" className="px-4">Overview</TabsTrigger>
                <TabsTrigger value="itinerary" className="px-4">Itinerary</TabsTrigger>
                <TabsTrigger value="included" className="px-4">What's included</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6 space-y-6">
                <p className="leading-relaxed text-pretty text-muted-foreground">{tour.description}</p>
                <div>
                  <h3 className="mb-3 font-semibold">Amenities</h3>
                  <div className="flex flex-wrap gap-2">
                    {tour.amenities.map((a) => (
                      <span key={a} className="rounded-full border bg-card px-3 py-1 text-sm">{a}</span>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="itinerary" className="mt-6">
                <ol className="relative space-y-6 border-l-2 border-dashed pl-8">
                  {tour.plan.map((step, i) => (
                    <li key={step} className="relative">
                      <span className="absolute top-0 -left-[45px] flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-4 ring-background">
                        {i + 1}
                      </span>
                      <h4 className="font-semibold">{tour.days === 1 ? ["Morning", "Midday", "Afternoon"][i] ?? `Stop ${i + 1}` : `Day ${i + 1}`}</h4>
                      <p className="mt-1 text-sm text-muted-foreground">{step.replace(/^(Morning|Midday|Afternoon): /, "")}</p>
                    </li>
                  ))}
                </ol>
              </TabsContent>

              <TabsContent value="included" className="mt-6 grid gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border bg-card p-5">
                  <h3 className="mb-3 font-semibold">Included</h3>
                  <ul className="space-y-2 text-sm">
                    {tour.included.map((i) => (
                      <li key={i} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" /> {i}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border bg-card p-5">
                  <h3 className="mb-3 font-semibold">Not included</h3>
                  <ul className="space-y-2 text-sm">
                    {tour.excluded.map((i) => (
                      <li key={i} className="flex gap-2 text-muted-foreground">
                        <X className="mt-0.5 size-4 shrink-0 text-destructive" /> {i}
                      </li>
                    ))}
                  </ul>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Booking card */}
          <aside>
            <div className="sticky top-24 rounded-3xl border bg-card p-6 shadow-xl shadow-slate-900/5">
              <div className="text-sm text-muted-foreground">From</div>
              <div className="tabular text-3xl font-semibold tracking-tight">
                {formatBDT(tour.price)}
                <span className="text-sm font-normal text-muted-foreground"> /person</span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Departure date</label>
                  <Select value={date} onValueChange={setDate}>
                    <SelectTrigger className="w-full">
                      <CalendarDays className="text-muted-foreground" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {departures.map((d, i) => (
                        <SelectItem key={d} value={d}>
                          {formatDate(d)} {i === 0 && "· few seats left"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-sm font-medium">Travelers</span>
                  <div className="flex items-center justify-between rounded-lg border px-3 py-1.5">
                    <span className="text-sm text-muted-foreground">Adults & children</span>
                    <div className="flex items-center gap-3">
                      <Button size="icon-sm" variant="outline" aria-label="Fewer travelers" disabled={travelers <= 1} onClick={() => setTravelers((n) => n - 1)}>
                        <Minus />
                      </Button>
                      <span className="tabular w-5 text-center font-medium" aria-live="polite">{travelers}</span>
                      <Button
                        size="icon-sm"
                        variant="outline"
                        aria-label="More travelers"
                        onClick={() => (travelers >= maxTravelers ? toast.info(`For groups over ${maxTravelers}, contact us for a private tour.`) : setTravelers((n) => n + 1))}
                      >
                        <Plus />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>{formatBDT(tour.price)} × {travelers}</span>
                  <span className="tabular">{formatBDT(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Service fee</span>
                  <span className="tabular">{formatBDT(fee)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span className="tabular">{formatBDT(total)}</span>
                </div>
              </div>

              <Button size="lg" className="mt-5 w-full" onClick={() => setBookingOpen(true)}>
                Book now
              </Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5 text-success" /> Free cancellation up to 7 days before departure
              </p>
            </div>
          </aside>
        </div>
      </Container>

      {related.length > 0 && (
        <section className="border-t bg-muted/40 py-16">
          <Container>
            <SectionHeading title="You might also like" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t) => (
                <PublicTourCard key={t.slug} tour={t} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <BookingDialog open={bookingOpen} onOpenChange={setBookingOpen} tour={tour} date={date} travelers={travelers} total={total} />
    </>
  );
}
