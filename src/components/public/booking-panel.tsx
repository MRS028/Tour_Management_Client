import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { CalendarDays, CreditCard, Loader2, Lock, Minus, Plus, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { CompleteProfileDialog } from "./complete-profile-dialog";
import { useCreateBooking } from "@/api/bookings";
import { useAuth } from "@/hooks/useAuth";
import { ApiError, errorMessage } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { isUpcoming } from "@/lib/tour";
import { cn } from "@/lib/utils";
import type { Tour } from "@/types/api";

const MAX_PER_BOOKING = 10;

/** Sticky price card: travelers → login / profile check → confirm → SSLCommerz. */
export function BookingPanel({ tour }: { tour: Tour }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const createBooking = useCreateBooking();
  const [travelers, setTravelers] = useState(1);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const price = tour.costFrom ?? 0;
  // seatsLeft comes from the single-tour endpoint (null = no group-size limit)
  const seatsLeft = typeof tour.seatsLeft === "number" ? tour.seatsLeft : null;
  const soldOut = seatsLeft === 0;
  const maxTravelers = Math.max(1, Math.min(tour.maxGuest ?? MAX_PER_BOOKING, MAX_PER_BOOKING, seatsLeft ?? MAX_PER_BOOKING));
  const total = price * travelers; // the backend charges exactly costFrom × guestCount
  const departed = !isUpcoming(tour);
  const bookable = price > 0 && !departed && !soldOut;

  const start = () => {
    if (!user) {
      toast.info("Please sign in to book this tour");
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    if (!user.phone || !user.address) {
      setProfileOpen(true);
      return;
    }
    setConfirmOpen(true);
  };

  const confirm = async () => {
    try {
      const { paymentUrl } = await createBooking.mutateAsync({ tour: tour._id, guestCount: travelers });
      toast.success("Booking created", { description: "Redirecting you to SSLCommerz to pay securely…" });
      window.location.href = paymentUrl; // SSLCommerz redirects back to /payment/success|fail|cancel
    } catch (e) {
      if (e instanceof ApiError && e.code === "PROFILE_INCOMPLETE") {
        setConfirmOpen(false);
        setProfileOpen(true);
        return;
      }
      toast.error("Couldn't create the booking", { description: errorMessage(e) });
    }
  };

  return (
    <>
      <div className="sticky top-24 rounded-xl border bg-card p-6 shadow-[0_24px_60px_-30px_rgb(6_42_31/0.35)]">
        <div className="text-sm text-muted-foreground">From</div>
        <div className="tabular font-display text-[2.4rem] leading-tight">
          {price ? formatBDT(price) : "—"}
          <span className="text-sm font-normal text-muted-foreground"> /person</span>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm">
            <CalendarDays className="size-4 text-muted-foreground" />
            <div>
              <div className="text-xs text-muted-foreground">Departure</div>
              <div className="font-medium">
                {tour.startDate ? formatDate(tour.startDate) : "Flexible"}
                {tour.endDate && tour.startDate && ` → ${formatDate(tour.endDate)}`}
              </div>
            </div>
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
                  onClick={() =>
                    travelers >= maxTravelers
                      ? toast.info(
                          seatsLeft !== null && seatsLeft <= MAX_PER_BOOKING
                            ? `Only ${seatsLeft} seat${seatsLeft === 1 ? "" : "s"} left on this tour.`
                            : `Up to ${maxTravelers} travelers per booking. Contact us for larger groups.`,
                        )
                      : setTravelers((n) => n + 1)
                  }
                >
                  <Plus />
                </Button>
              </div>
            </div>
            {seatsLeft !== null && !departed && (
              <p className={cn("flex items-center gap-1.5 text-xs", seatsLeft <= 5 ? "font-medium text-warning" : "text-muted-foreground")}>
                <Users className="size-3.5" />
                {soldOut ? "Fully booked" : seatsLeft <= 5 ? `Only ${seatsLeft} seat${seatsLeft === 1 ? "" : "s"} left — book soon` : `${seatsLeft} of ${tour.maxGuest} seats available`}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>{formatBDT(price)} × {travelers}</span>
            <span className="tabular">{formatBDT(total)}</span>
          </div>
          <Separator />
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span className="tabular">{formatBDT(total)}</span>
          </div>
        </div>

        <Button size="lg" className="mt-5 w-full" disabled={!bookable} onClick={start}>
          {departed ? "This tour has departed" : soldOut ? "Fully booked" : price ? "Book now" : "Not bookable yet"}
        </Button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5 text-success" /> Secure payment with bKash, Nagad or card
        </p>
      </div>

      <CompleteProfileDialog
        open={profileOpen}
        onOpenChange={setProfileOpen}
        onDone={() => {
          setProfileOpen(false);
          setConfirmOpen(true);
        }}
      />

      <Dialog open={confirmOpen} onOpenChange={(o) => !createBooking.isPending && setConfirmOpen(o)}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm your booking</DialogTitle>
            <DialogDescription>You'll be taken to SSLCommerz to complete the payment.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 rounded-xl bg-muted/50 p-4 text-sm">
            <div className="font-medium">{tour.title}</div>
            <div className="flex justify-between text-muted-foreground">
              <span>Departure</span>
              <span>{tour.startDate ? formatDate(tour.startDate) : "Flexible"}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Travelers</span>
              <span>{travelers}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Booked by</span>
              <span className="truncate pl-4">{user?.name}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span className="tabular">{formatBDT(total)}</span>
            </div>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3.5" /> Your seat is held as "pending" until the payment completes.
          </p>
          <DialogFooter>
            <Button variant="outline" disabled={createBooking.isPending} onClick={() => setConfirmOpen(false)}>
              Back
            </Button>
            <Button onClick={confirm} disabled={createBooking.isPending}>
              {createBooking.isPending ? <Loader2 className="animate-spin" /> : <CreditCard />}
              {createBooking.isPending ? "Creating booking…" : `Pay ${formatBDT(total)}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
