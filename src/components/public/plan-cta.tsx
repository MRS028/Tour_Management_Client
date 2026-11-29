import { Link } from "react-router";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { photo, PHOTOS } from "@/data/images";

/** Closing band on the home page: help for people who haven't picked a trip yet. */
export function PlanCta() {
  return (
    <section className="grid overflow-hidden rounded-xl border bg-card md:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col justify-center p-8 md:p-12">
        <h2 className="font-display text-[2rem] leading-[1.1] text-balance md:text-[2.5rem]">Not sure where to go yet?</h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-pretty text-muted-foreground">
          Tell us your dates, who's coming and what you'd like to see. A planner replies within one business day, usually with two or three trips that fit.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="rounded-full">
            <Link to="/contact">
              <MessageCircle /> Message a planner
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full">
            <Link to="/tours">See every tour</Link>
          </Button>
        </div>
      </div>
      <img src={photo(PHOTOS.mistyHills, 1200)} alt="Misty green hills" loading="lazy" className="h-64 w-full object-cover md:h-full" />
    </section>
  );
}
