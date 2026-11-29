import { Link } from "react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/public/section-heading";
import { PageHero } from "@/components/public/page-hero";
import { DIVISIONS, divisionInfo, publicTours } from "@/data/public-tours";
import { photo, PHOTOS } from "@/data/images";
import { formatBDT } from "@/lib/format";

export default function PublicDestinations() {
  return (
    <>
      <PageHero
        eyebrow="Destinations"
        title="Explore Bangladesh, one division at a time"
        description="Golden beaches in the south, tea gardens in the north-east, mangroves in the west — here is where we travel."
        image={photo(PHOTOS.greenHills, 1800)}
      />

      <Container className="space-y-8 py-14 md:py-20">
        {DIVISIONS.map((division, i) => {
          const tours = publicTours.filter((t) => t.division === division);
          const from = Math.min(...tours.map((t) => t.price));
          return (
            <article key={division} className="grid overflow-hidden rounded-3xl border bg-card md:grid-cols-2">
              <div className={`relative min-h-64 overflow-hidden bg-muted ${i % 2 === 1 ? "md:order-2" : ""}`}>
                <img src={divisionInfo[division].image} alt={division} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 hover:scale-105" />
              </div>
              <div className="flex flex-col p-6 md:p-10">
                <p className="text-sm font-semibold tracking-wide text-primary uppercase">{division} division</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{divisionInfo[division].tagline}</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {tours.length} {tours.length === 1 ? "tour" : "tours"} · from <span className="font-medium text-foreground">{formatBDT(from)}</span> per person
                </p>
                <ul className="mt-6 space-y-2">
                  {tours.map((t) => (
                    <li key={t.slug}>
                      <Link
                        to={`/tours/${t.slug}`}
                        className="group flex items-center gap-3 rounded-xl border p-2.5 transition-colors hover:border-primary/40 hover:bg-primary/5"
                      >
                        <img src={t.images[0]} alt="" loading="lazy" className="size-12 shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{t.title}</div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3" /> {t.location} · {t.days} {t.days === 1 ? "day" : "days"}
                          </div>
                        </div>
                        <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" className="mt-6 self-start">
                  <Link to={`/tours?division=${division}`}>
                    See all {division} tours <ArrowRight />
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
