import { useState } from "react";
import { Link } from "react-router";
import { Check, Copy, TicketPercent } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/public/section-heading";
import { PageHero } from "@/components/public/page-hero";
import { QueryError } from "@/components/public/query-state";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PROMO_KEY, useOffers } from "@/api/coupons";
import { photo, PHOTOS } from "@/data/images";
import { formatBDT, formatDate } from "@/lib/format";
import { usePageMeta } from "@/hooks/usePageMeta";
import type { PublicOffer } from "@/types/api";

export default function Offers() {
  usePageMeta({ title: "Offers & promo codes", description: "Current TourPro promo codes and seasonal discounts on guided tours across Bangladesh." });
  const { data, isLoading, isError, error, refetch } = useOffers();

  return (
    <>
      <PageHero
        title="Offers & promo codes"
        description="Copy a code, pick a tour and enter it in the booking panel. The discount is applied before you pay."
        image={photo(PHOTOS.sunsetBeach, 1400)}
      />
      <Container className="py-14 md:py-20">
        {isError ? (
          <QueryError error={error} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-44 rounded-xl" />
            ))}
          </div>
        ) : !data?.length ? (
          <EmptyState
            icon={TicketPercent}
            title="No offers running right now"
            description="New promo codes go up before each season. In the meantime, every tour price already includes transport, stays and a guide."
            action={
              <Button asChild>
                <Link to="/tours">Browse tours</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {data.map((o) => (
              <OfferTicket key={o._id} offer={o} />
            ))}
          </div>
        )}

        <div className="mt-14 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          <h2 className="mb-2 font-display text-2xl text-foreground">How promo codes work</h2>
          <p>
            One code per booking. The discount is worked out on our side when you press "Book now", and the invoice shows the original price, the discount and what you paid. Codes
            can't be added after paying. If a code has a minimum spend or only covers certain trips, that's written on its card.
          </p>
        </div>
      </Container>
    </>
  );
}

function OfferTicket({ offer: o }: { offer: PublicOffer }) {
  const [copied, setCopied] = useState(false);
  const big = o.type === "percent" ? `${o.value}%` : formatBDT(o.value);
  const scope = o.tours.length ? o.tours.map((t) => t.title).join(", ") : o.divisions.length ? `Tours in ${o.divisions.map((d) => d.name).join(", ")}` : "Every tour";
  const browse = o.tours.length === 1 ? `/tours/${o.tours[0].slug}` : o.divisions.length === 1 ? `/tours?division=${o.divisions[0]._id}` : "/tours";

  const copy = async () => {
    try {
      sessionStorage.setItem(PROMO_KEY, o.code);
      await navigator.clipboard.writeText(o.code);
      setCopied(true);
      toast.success(`Copied ${o.code}`, { description: "It's filled in for you on the tour page." });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info(`Your code is ${o.code}`);
    }
  };

  return (
    <article className="relative flex overflow-hidden rounded-xl border bg-card">
      {/* stub */}
      <div className="flex w-32 shrink-0 flex-col items-center justify-center bg-primary px-3 text-center text-primary-foreground sm:w-40 dark:bg-[#0d3a2c] dark:text-white">
        <span className="font-display text-[2.4rem] leading-none sm:text-[2.9rem]">{big}</span>
        <span className="mt-1 text-sm text-white/80">off</span>
      </div>
      {/* perforation with notches */}
      <div className="relative w-0 border-l-2 border-dashed border-border" aria-hidden>
        <span className="absolute -top-3 -left-3 size-6 rounded-full bg-background" />
        <span className="absolute -bottom-3 -left-3 size-6 rounded-full bg-background" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <h2 className="font-display text-[1.5rem] leading-tight text-balance">{o.title}</h2>
        {o.description && <p className="mt-1.5 text-sm text-pretty text-muted-foreground">{o.description}</p>}
        <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
          <li>{scope}</li>
          {o.type === "percent" && o.maxDiscount && <li>Up to {formatBDT(o.maxDiscount)} off a booking</li>}
          {o.minSpend ? <li>On bookings of {formatBDT(o.minSpend)} or more</li> : null}
          {o.endsAt && <li>Book by {formatDate(o.endsAt)}</li>}
          {o.spotsLeft !== null && o.spotsLeft <= 20 && <li className="font-medium text-warning">{o.spotsLeft} uses left</li>}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <button
            type="button"
            onClick={copy}
            className="flex items-center gap-2 rounded-lg border-2 border-dashed border-primary/40 px-3 py-1.5 font-mono text-sm font-semibold tracking-wide text-primary transition-colors hover:bg-primary/5"
            aria-label={`Copy code ${o.code}`}
          >
            {o.code} {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          </button>
          <Button asChild variant="ghost" size="sm">
            <Link to={browse} onClick={() => sessionStorage.setItem(PROMO_KEY, o.code)}>See tours</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
