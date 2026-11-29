import { Link } from "react-router";
import { ArrowRight, BadgeCheck, CreditCard, ShieldCheck, Star, Wallet } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Container, SectionHeading } from "@/components/public/section-heading";
import { HeroSearch } from "@/components/public/hero-search";
import { PublicTourCard, PublicTourCardSkeleton } from "@/components/public/public-tour-card";
import { QueryError } from "@/components/public/query-state";
import { PlanCta } from "@/components/public/plan-cta";
import { useTours } from "@/api/tours";
import { useDivisions } from "@/api/divisions";
import { useLatestReviews } from "@/api/reviews";
import { photo, PHOTOS } from "@/data/images";
import { formatDate, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";

const reasons = [
  { icon: BadgeCheck, title: "Local guides on every trip", text: "Licensed guides from the region you're visiting, who know the boatmen, the tea estates and the best time to arrive." },
  { icon: Wallet, title: "One price, everything in it", text: "Transport, stays, entry tickets and the guide are in the price you see. Nothing to pay at the destination." },
  { icon: ShieldCheck, title: "Small groups, checked stays", text: "Vehicles and hotels we've used ourselves, and a phone number that answers if anything goes wrong." },
  { icon: CreditCard, title: "Pay the way you already do", text: "bKash, Nagad, Rocket or card through SSLCommerz. Your seat is confirmed the moment it's paid." },
];

const steps = [
  { title: "Pick a trip", text: "Filter by region or style and read the day-by-day plan, what's included and how many seats are left." },
  { title: "Pay to confirm", text: "Choose how many are travelling and pay online. The invoice lands in your inbox straight away." },
  { title: "Meet your guide", text: "We send the meeting point before departure. From there, transport, stays and tickets are handled." },
];

export default function Home() {
  usePageMeta({});
  const featured = useTours({ limit: 6, sort: "startDate" });
  const divisions = useDivisions();
  const reviews = useLatestReviews(3);
  const topDivisions = [...(divisions.data?.data ?? [])].sort((a, b) => (b.tourCount ?? 0) - (a.tourCount ?? 0)).slice(0, 6);
  const nextDepartures = featured.data?.data.slice(0, 4) ?? [];

  const facts = [
    { value: featured.data?.meta.total ?? "—", label: "tours on sale" },
    { value: divisions.data?.data.length ?? "—", label: "divisions covered" },
    { value: "1–10", label: "travelers per booking" },
  ];

  return (
    <>
      {/* Hero: a flag-like split — green field, photo, and the red sun on the seam */}
      <section className="relative isolate overflow-hidden bg-primary text-white dark:bg-[#0d3a2c]">
        <div className="grid min-h-[min(860px,100svh)] lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)]">
          <div className="relative order-2 flex items-center lg:order-1">
            <div className="mx-auto w-full max-w-7xl px-4 pt-20 pb-16 md:px-6 lg:mr-0 lg:max-w-[48rem] lg:py-28 lg:pr-24 lg:pl-10 xl:pr-32">
              <h1 className="font-display text-[2.9rem] leading-[1.02] text-balance sm:text-[3.6rem] lg:text-[3.6rem] xl:text-[4.4rem]">
                See Bangladesh with the people who call it home.
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-pretty text-white/80">
                Small-group tours to Cox's Bazar, Sajek, Sylhet's tea gardens and the Sundarbans — transport, stays and a local guide included.
              </p>
              <HeroSearch className="mt-9" />
              {nextDepartures.length > 0 && (
                <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/70">
                  <span>Leaving soon:</span>
                  {nextDepartures.map((t) => (
                    <Link key={t.slug} to={`/tours/${t.slug}`} className="text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white">
                      {(t.location ?? t.title).split(",")[0]}
                    </Link>
                  ))}
                </p>
              )}
            </div>
          </div>

          <div className="relative order-1 h-72 sm:h-96 lg:order-2 lg:h-auto">
            <img src={photo(PHOTOS.tropicalBeach, 1800)} alt="Sunrise over the sea" className="absolute inset-0 size-full object-cover" fetchPriority="high" />
            {/* the sun: straddles the seam like the disc on the flag */}
            <span
              aria-hidden
              className="sun-rise absolute z-10 top-full left-[80%] size-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun shadow-[0_0_0_10px_rgb(244_42_65/0.12)] sm:size-36 lg:top-[38%] lg:left-0 lg:size-[clamp(11rem,15vw,15rem)]"
            />
          </div>
        </div>
      </section>

      {/* Facts from the live catalogue */}
      <Container>
        <dl className="grid grid-cols-2 border-b py-8 md:grid-cols-3 md:divide-x">
          {facts.map((f) => (
            <div key={f.label} className="px-1 py-3 md:px-8 md:first:pl-0">
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <span className="tabular block font-display text-4xl">{f.value}</span>
                <span className="text-sm text-muted-foreground">{f.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* Divisions */}
      <Container className="py-20 md:py-28">
        <SectionHeading
          title="From the coast to the hills"
          description="Pick a region to see every tour we run there."
          action={
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/destinations">
                All destinations <ArrowRight />
              </Link>
            </Button>
          }
        />
        {divisions.isError ? (
          <QueryError error={divisions.error} onRetry={() => divisions.refetch()} />
        ) : (
          <div className="grid auto-rows-[230px] gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {divisions.isLoading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className={cn("rounded-xl", i === 0 && "sm:col-span-2 lg:row-span-2")} />)
              : topDivisions.map((d, i) => (
                  <Link
                    key={d._id}
                    to={`/tours?division=${d._id}`}
                    className={cn(
                      "group relative overflow-hidden rounded-xl bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                      i === 0 && "sm:col-span-2 lg:row-span-2",
                    )}
                  >
                    <img src={d.thumbnail} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                      <div className="min-w-0">
                        <h3 className={cn("font-display leading-none", i === 0 ? "text-[2.6rem]" : "text-[1.75rem]")}>{d.name}</h3>
                        {d.description && <p className={cn("mt-2 text-sm text-white/80", i === 0 ? "line-clamp-2 max-w-md" : "line-clamp-1")}>{d.description}</p>}
                      </div>
                      <span className="shrink-0 text-sm text-white/85">
                        {d.tourCount ?? 0} {d.tourCount === 1 ? "tour" : "tours"}
                      </span>
                    </div>
                  </Link>
                ))}
          </div>
        )}
      </Container>

      {/* Featured tours */}
      <section className="border-y bg-card py-20 md:py-28">
        <Container>
          <SectionHeading
            title="Leaving in the next few months"
            description="The soonest departures across every region, with seats still open."
            action={
              <Button asChild className="rounded-full">
                <Link to="/tours">
                  Browse all tours <ArrowRight />
                </Link>
              </Button>
            }
          />
          {featured.isError ? (
            <QueryError error={featured.error} onRetry={() => featured.refetch()} />
          ) : (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {featured.isLoading
                ? Array.from({ length: 6 }).map((_, i) => <PublicTourCardSkeleton key={i} />)
                : featured.data?.data.map((t) => <PublicTourCard key={t._id} tour={t} />)}
            </div>
          )}
        </Container>
      </section>

      {/* Why us — a list, not a grid of boxes */}
      <Container className="grid items-center gap-12 py-20 md:py-28 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <img src={photo(PHOTOS.valleyRoad, 1200)} alt="A road winding through green hills" loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover sm:aspect-[4/3] lg:aspect-[4/5]" />
        <div>
          <SectionHeading className="mb-6" title="What's taken care of" description="We're a Dhaka-based team of guides and planners. These are the things travelers tell us they came back for." />
          <ul className="divide-y border-y">
            {reasons.map((r) => (
              <li key={r.title} className="flex gap-4 py-5">
                <r.icon className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <h3 className="font-semibold">{r.title}</h3>
                  <p className="mt-1 text-pretty text-muted-foreground">{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* How it works — a real sequence, so it's numbered */}
      <section className="bg-primary py-20 text-primary-foreground md:py-28 dark:bg-[#0d3a2c] dark:text-white">
        <Container>
          <h2 className="max-w-xl font-display text-[2.1rem] leading-[1.1] md:text-[2.75rem]">Booking takes about three minutes</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t border-white/25 pt-6">
                <span className="font-display text-5xl text-white/50">{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 max-w-sm leading-relaxed text-pretty text-white/75">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Real reviews from travelers (hidden until there are some) */}
      {!!reviews.data?.length && (
        <Container className="py-20 md:py-28">
          <SectionHeading title="From people who've been" />
          <div className="grid gap-x-10 gap-y-12 md:grid-cols-3">
            {reviews.data.map((r) => {
              const tour = typeof r.tour === "object" ? r.tour : null;
              return (
                <figure key={r._id} className="flex flex-col">
                  <div className="flex gap-0.5" aria-label={`${r.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={cn("size-4", i < r.rating ? "fill-warning text-warning" : "text-muted-foreground/30")} />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 font-display text-[1.35rem] leading-snug text-pretty">“{r.comment}”</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <Avatar className="size-10">
                      <AvatarImage src={r.user?.picture} alt="" />
                      <AvatarFallback>{initials(r.user?.name ?? "Traveler")}</AvatarFallback>
                    </Avatar>
                    <div className="text-sm">
                      <div className="font-medium">{r.user?.name ?? "Traveler"}</div>
                      <div className="text-muted-foreground">
                        {tour ? (
                          <Link to={`/tours/${tour.slug}`} className="hover:text-primary">{tour.title}</Link>
                        ) : (
                          formatDate(r.createdAt)
                        )}
                      </div>
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </Container>
      )}

      <Container className={cn("pb-20 md:pb-28", !reviews.data?.length && "pt-20 md:pt-28")}>
        <PlanCta />
      </Container>
    </>
  );
}
