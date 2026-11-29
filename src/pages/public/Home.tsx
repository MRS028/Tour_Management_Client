import { Link } from "react-router";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CreditCard,
  Headset,
  MapPinned,
  Quote,
  Search,
  ShieldCheck,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/public/section-heading";
import { HeroSearch } from "@/components/public/hero-search";
import { PublicTourCard, PublicTourCardSkeleton } from "@/components/public/public-tour-card";
import { QueryError } from "@/components/public/query-state";
import { Skeleton } from "@/components/ui/skeleton";
import { NewsletterCta } from "@/components/public/newsletter-cta";
import { testimonials } from "@/data/testimonials";
import { useTours } from "@/api/tours";
import { useDivisions } from "@/api/divisions";
import { photo, PHOTOS } from "@/data/images";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";

const stats = (tourCount?: number) => [
  { value: "25k+", label: "Happy travelers", icon: Users },
  { value: tourCount ? `${tourCount}+` : "—", label: "Curated tours", icon: MapPinned },
  { value: "4.8/5", label: "Average rating", icon: Star },
  { value: "24/7", label: "Traveler support", icon: Headset },
];

const reasons = [
  { icon: BadgeCheck, title: "Handpicked experiences", text: "Every itinerary is tested by our team and run with licensed local guides." },
  { icon: Wallet, title: "Honest, all-in pricing", text: "Transport, stays and guides included — no surprise fees at the destination." },
  { icon: ShieldCheck, title: "Safe & insured trips", text: "Vetted vehicles, verified hotels and emergency support on every departure." },
  { icon: CreditCard, title: "Easy, secure payment", text: "Pay with bKash, Nagad or card through SSLCommerz, with instant confirmation." },
];

const steps = [
  { icon: Search, title: "Choose your tour", text: "Browse by division or trip style and compare day-by-day plans." },
  { icon: CalendarCheck, title: "Book in minutes", text: "Pick your departure, add travelers and pay securely online." },
  { icon: MapPinned, title: "Just show up", text: "We handle tickets, stays and transfers — you enjoy the journey." },
];

export default function Home() {
  usePageMeta({});
  // live data: next departures first, and the busiest divisions
  const featured = useTours({ limit: 6, sort: "startDate" });
  const divisions = useDivisions();
  const topDivisions = [...(divisions.data?.data ?? [])].sort((a, b) => (b.tourCount ?? 0) - (a.tourCount ?? 0)).slice(0, 6);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate flex min-h-[92vh] items-center overflow-hidden pt-16">
        <img src={photo(PHOTOS.tropicalBeach, 2000)} alt="" className="absolute inset-0 -z-10 size-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-slate-950/70 via-slate-950/45 to-slate-950/80" />
        <Container className="py-20 text-white">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm backdrop-blur">
              <Star className="size-3.5 fill-amber-400 text-amber-400" /> Rated 4.8 by 25,000+ travelers
            </span>
            <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Discover the hidden beauty of <span className="text-indigo-300">Bangladesh</span>
            </h1>
            <p className="max-w-xl text-lg text-pretty text-white/80">
              From the world's longest beach to cloud-wrapped hills and the mangroves of the Sundarbans — curated tours with local guides and everything taken care of.
            </p>
            <HeroSearch />
            <div className="flex flex-wrap items-center gap-2 text-sm text-white/75">
              <span>Popular:</span>
              {featured.data?.data.slice(0, 4).map((t) => (
                <Link key={t.slug} to={`/tours/${t.slug}`} className="rounded-full border border-white/20 px-3 py-1 transition-colors hover:bg-white/15 hover:text-white">
                  {(t.location ?? t.title).split(",")[0]}
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Stats */}
      <Container className="relative z-10 -mt-12">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border shadow-xl shadow-slate-900/5 md:grid-cols-4">
          {stats(featured.data?.meta.total).map((s) => (
            <div key={s.label} className="flex items-center gap-4 bg-card p-5 md:p-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="size-5" />
              </span>
              <div>
                <div className="tabular text-2xl font-semibold tracking-tight">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </Container>

      {/* Divisions */}
      <Container className="py-20 md:py-24">
        <SectionHeading
          eyebrow="Explore by region"
          title="From the coast to the hills"
          description="Pick a region to see every tour we run there."
          action={
            <Button asChild variant="outline">
              <Link to="/destinations">
                All destinations <ArrowRight />
              </Link>
            </Button>
          }
        />
        {divisions.isError ? (
          <QueryError error={divisions.error} onRetry={() => divisions.refetch()} />
        ) : (
          /* first tile is large: 3-col → [0 0 1][0 0 2][3 4 5] */
          <div className="grid auto-rows-[220px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {divisions.isLoading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className={cn("rounded-2xl", i === 0 && "sm:col-span-2 lg:row-span-2")} />)
              : topDivisions.map((d, i) => (
                  <Link
                    key={d._id}
                    to={`/tours?division=${d._id}`}
                    className={cn("group relative overflow-hidden rounded-2xl bg-muted", i === 0 && "sm:col-span-2 lg:row-span-2")}
                  >
                    <img src={d.thumbnail} alt={d.name} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                      <div className="min-w-0">
                        <h3 className={cn("font-semibold tracking-tight", i === 0 ? "text-3xl" : "text-xl")}>{d.name}</h3>
                        {d.description && <p className={cn("text-sm text-white/80", i === 0 ? "line-clamp-2 max-w-md" : "line-clamp-1")}>{d.description}</p>}
                      </div>
                      <span className="shrink-0 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-900">
                        {d.tourCount ?? 0} {d.tourCount === 1 ? "tour" : "tours"}
                      </span>
                    </div>
                  </Link>
                ))}
          </div>
        )}
      </Container>

      {/* Featured tours */}
      <section className="bg-muted/40 py-20 md:py-24">
        <Container>
          <SectionHeading
            eyebrow="Most loved"
            title="Featured tours this season"
            description="Small groups, flexible departures and everything included."
            action={
              <Button asChild>
                <Link to="/tours">
                  Browse all tours <ArrowRight />
                </Link>
              </Button>
            }
          />
          {featured.isError ? (
            <QueryError error={featured.error} onRetry={() => featured.refetch()} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.isLoading
                ? Array.from({ length: 6 }).map((_, i) => <PublicTourCardSkeleton key={i} />)
                : featured.data?.data.map((t) => <PublicTourCard key={t._id} tour={t} />)}
            </div>
          )}
        </Container>
      </section>

      {/* Why us */}
      <Container className="grid items-center gap-12 py-20 md:py-24 lg:grid-cols-2">
        <div className="relative">
          <img src={photo(PHOTOS.valleyRoad, 1200)} alt="Tea garden road" loading="lazy" className="aspect-[4/5] w-full rounded-3xl object-cover sm:aspect-[4/3] lg:aspect-[4/5]" />
          <div className="absolute -right-2 -bottom-6 max-w-60 rounded-2xl border bg-card p-4 shadow-xl sm:right-6">
            <div className="flex -space-x-2">
              {testimonials.map((t) => (
                <Avatar key={t.name} className="size-9 border-2 border-card">
                  <AvatarImage src={t.avatar} alt="" />
                  <AvatarFallback>{initials(t.name)}</AvatarFallback>
                </Avatar>
              ))}
            </div>
            <p className="mt-2 text-sm font-medium">3,200+ trips completed this year</p>
            <p className="text-xs text-muted-foreground">98% of travelers would book again</p>
          </div>
        </div>
        <div>
          <SectionHeading
            className="mb-8"
            eyebrow="Why TourPro"
            title="Travel made simple, from booking to boarding"
            description="We're a Dhaka-based team of travelers and guides who obsess over the details so your trip just works."
          />
          <div className="grid gap-5 sm:grid-cols-2">
            {reasons.map((r) => (
              <div key={r.title} className="rounded-2xl border bg-card p-5 transition-colors hover:border-primary/30">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <r.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{r.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>

      {/* How it works */}
      <section className="border-y bg-card py-20 md:py-24">
        <Container>
          <SectionHeading align="center" eyebrow="How it works" title="Your trip in three easy steps" />
          <div className="relative grid gap-10 md:grid-cols-3">
            <div className="absolute top-7 right-[16%] left-[16%] hidden border-t-2 border-dashed md:block" />
            {steps.map((s, i) => (
              <div key={s.title} className="relative text-center">
                <span className="relative mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
                  <s.icon className="size-6" />
                  <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 border-card bg-brand-accent text-xs font-semibold text-white">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Testimonials */}
      <Container className="py-20 md:py-24">
        <SectionHeading align="center" eyebrow="Traveler stories" title="Loved by explorers across Bangladesh" />
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-2xl border bg-card p-6">
              <Quote className="size-8 text-primary/25" />
              <div className="mt-3 flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={cn("size-4", i < t.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-pretty">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t pt-4">
                <Avatar className="size-10">
                  <AvatarImage src={t.avatar} alt="" />
                  <AvatarFallback>{initials(t.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {t.city} · {t.tour}
                  </div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>

      <Container className="pb-20 md:pb-24">
        <NewsletterCta />
      </Container>
    </>
  );
}
