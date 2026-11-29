import { useState } from "react";
import { Link } from "react-router";
import { CalendarDays, CreditCard, Loader2, MapPin, Star, Ticket, Users, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/dashboard/booking-status";
import { QueryError } from "@/components/public/query-state";
import { InvoiceButton } from "@/components/invoice-button";
import { ReviewDialog } from "@/components/reviews/review-dialog";
import { useMyReviews } from "@/api/reviews";
import { useInitPayment, useMyBookings, useUpdateBookingStatus } from "@/api/bookings";
import { errorMessage } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { tourImage } from "@/lib/tour";
import type { Booking, Review } from "@/types/api";

/** Same rule as the backend: completed, or confirmed and the trip has ended. */
const reviewable = (b: Booking) =>
  b.status === "completed" || (b.status === "confirmed" && !!b.tour?.endDate && new Date(b.tour.endDate) < new Date());

type Filter = "all" | "upcoming" | "unpaid" | "past";

const FILTERS: Record<Filter, { label: string; test: (b: Booking) => boolean }> = {
  all: { label: "All", test: () => true },
  upcoming: {
    label: "Upcoming",
    test: (b) => b.status === "confirmed" && (!b.tour?.startDate || new Date(b.tour.startDate) >= new Date()),
  },
  unpaid: { label: "Awaiting payment", test: (b) => b.status === "pending" || b.status === "failed" },
  past: { label: "Past & cancelled", test: (b) => b.status === "completed" || b.status === "cancelled" },
};

export default function MyBookings() {
  const { data, isLoading, isError, error, refetch } = useMyBookings();
  const pay = useInitPayment();
  const updateStatus = useUpdateBookingStatus();
  const [filter, setFilter] = useState<Filter>("all");
  const [payingId, setPayingId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const [reviewing, setReviewing] = useState<{ booking: Booking; review?: Review } | null>(null);
  const { data: myReviews } = useMyReviews();
  const reviewByBooking = new Map((myReviews ?? []).map((r) => [r.booking ?? "", r]));

  const payNow = async (booking: Booking) => {
    setPayingId(booking._id);
    try {
      const { paymentUrl } = await pay.mutateAsync(booking._id);
      window.location.href = paymentUrl;
    } catch (e) {
      toast.error("Couldn't start the payment", { description: errorMessage(e) });
      setPayingId(null);
    }
  };

  const bookings = (data ?? []).filter(FILTERS[filter].test);
  const counts = Object.fromEntries(Object.entries(FILTERS).map(([k, f]) => [k, (data ?? []).filter(f.test).length])) as Record<Filter, number>;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">My bookings</h2>
          <p className="text-sm text-muted-foreground">Pay for pending trips, see confirmations and cancel unpaid bookings.</p>
        </div>
        <Button asChild variant="outline">
          <Link to="/tours">
            <Ticket /> Book another tour
          </Link>
        </Button>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)} className="mb-5">
        <div className="overflow-x-auto pb-1">
          <TabsList>
            {(Object.keys(FILTERS) as Filter[]).map((k) => (
              <TabsTrigger key={k} value={k} className="gap-1.5 px-3">
                {FILTERS[k].label}
                <span className="tabular rounded-full bg-muted-foreground/10 px-1.5 text-[11px] text-muted-foreground">{counts[k]}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={filter === "all" ? "No bookings yet" : "Nothing here"}
          description={filter === "all" ? "When you book a tour it will show up here." : "No bookings match this filter."}
          action={
            <Button asChild>
              <Link to="/tours">Explore tours</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const canPay = b.status === "pending" || b.status === "failed";
            return (
              <article key={b._id} className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row">
                <Link to={b.tour ? `/tours/${b.tour.slug}` : "#"} className="shrink-0">
                  <img
                    src={b.tour ? tourImage({ thumbnail: b.tour.thumbnail, images: [] }) : ""}
                    alt=""
                    className="h-32 w-full rounded-xl bg-muted object-cover sm:h-full sm:w-40"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link to={b.tour ? `/tours/${b.tour.slug}` : "#"} className="font-semibold hover:text-primary">
                        {b.tour?.title ?? "Tour no longer available"}
                      </Link>
                      {!!b.payment?.discount && (
                        <p className="mt-1 text-xs font-medium text-success">
                          Saved {formatBDT(b.payment.discount)} with {b.payment.couponCode}
                        </p>
                      )}
                      {b.payment?.refund && (
                        <p className="mt-1 text-xs font-medium text-info">
                          {b.payment.refund.status === "refunded" ? "Refunded" : "Refund in progress"}: {formatBDT(b.payment.refund.amount)}
                          {b.payment.refund.status === "processing" && " · usually 7–10 working days"}
                        </p>
                      )}
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {b.tour?.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="size-3.5" /> {b.tour.location}
                          </span>
                        )}
                        {b.tour?.startDate && (
                          <span className="flex items-center gap-1">
                            <CalendarDays className="size-3.5" /> {formatDate(b.tour.startDate)}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Users className="size-3.5" /> {b.guestCount} traveler{b.guestCount > 1 && "s"}
                          {!!b.coTravelers?.length && <span className="text-muted-foreground">· with {b.coTravelers.map((t) => t.name.split(" ")[0]).join(", ")}</span>}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <BookingStatusBadge status={b.status} />
                      <PaymentStatusBadge status={b.payment?.status} />
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                    <div className="text-xs text-muted-foreground">
                      Booked {formatDate(b.createdAt)}
                      {b.payment?.transactionId && <span className="ml-2 font-mono">{b.payment.transactionId}</span>}
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <span className="tabular mr-2 text-lg font-semibold">{formatBDT(b.payment?.amount ?? (b.tour?.costFrom ?? 0) * b.guestCount)}</span>
                      {b.payment?.status === "paid" && <InvoiceButton bookingId={b._id} />}
                      {b.tour && reviewable(b) &&
                        (reviewByBooking.get(b._id) ? (
                          <Button size="sm" variant="outline" onClick={() => setReviewing({ booking: b, review: reviewByBooking.get(b._id) })}>
                            <Star className="fill-warning text-warning" /> Your review
                          </Button>
                        ) : (
                          <Button size="sm" onClick={() => setReviewing({ booking: b })}>
                            <Star /> Write a review
                          </Button>
                        ))}
                      {canPay && (
                        <>
                          <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setCancelling(b)}>
                            <XCircle /> Cancel
                          </Button>
                          <Button size="sm" disabled={payingId === b._id} onClick={() => payNow(b)}>
                            {payingId === b._id ? <Loader2 className="animate-spin" /> : <CreditCard />}
                            {b.status === "failed" ? "Retry payment" : "Pay now"}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ReviewDialog
        open={!!reviewing}
        onOpenChange={(o) => !o && setReviewing(null)}
        tourTitle={reviewing?.booking.tour?.title ?? ""}
        bookingId={reviewing?.booking._id}
        review={reviewing?.review}
      />

      <ConfirmDialog
        open={!!cancelling}
        onOpenChange={(o) => !o && setCancelling(null)}
        title="Cancel this booking?"
        description={`Your unpaid booking for "${cancelling?.tour?.title}" will be cancelled and the seats released.`}
        confirmLabel="Cancel booking"
        onConfirm={async () => {
          if (!cancelling) return;
          try {
            await updateStatus.mutateAsync({ id: cancelling._id, status: "cancelled" });
            toast.success("Booking cancelled");
          } catch (e) {
            toast.error(errorMessage(e));
          }
          setCancelling(null);
        }}
      />
    </div>
  );
}
