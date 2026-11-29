import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { CalendarDays, CreditCard, IdCard, Loader2, Lock, Minus, Plus, ShieldCheck, TicketPercent, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { CompleteProfileDialog } from "./complete-profile-dialog";
import { CoTravelersFields } from "./co-travelers-fields";
import { checkCoTravelers, emptyTraveler } from "@/lib/co-travelers";
import { useCreateBooking } from "@/api/bookings";
import { PROMO_KEY, useApplyCoupon } from "@/api/coupons";
import { usePublicCompany } from "@/api/settings";
import { useAuth } from "@/hooks/useAuth";
import { ApiError, errorMessage } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { isUpcoming } from "@/lib/tour";
import { cn } from "@/lib/utils";
import type { CoTraveler, PricePreview, Tour } from "@/types/api";

const MAX_PER_BOOKING = 10;

/** Sticky price card: travelers → login / profile check → confirm → SSLCommerz. */
export function BookingPanel({ tour }: { tour: Tour }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const createBooking = useCreateBooking();
  // the assistant can send people here with ?travelers=N already chosen
  const [travelers, setTravelers] = useState(() => {
    const n = Number(new URLSearchParams(location.search).get("travelers"));
    return Number.isInteger(n) && n > 1 ? Math.min(n, MAX_PER_BOOKING) : 1;
  });
  const [coTravelers, setCoTravelers] = useState<CoTraveler[]>([]);
  const [ctErrors, setCtErrors] = useState<Record<number, string>>({});
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const applyCoupon = useApplyCoupon();
  const { data: site } = usePublicCompany();
  // the agency can require an approved NID + selfie before any booking
  const idStatus = user?.identity?.status ?? "none";
  const needsId = site?.verificationMode === "required" && idStatus !== "approved";
  const [promoOpen, setPromoOpen] = useState(() => !!sessionStorage.getItem(PROMO_KEY));
  const [code, setCode] = useState(() => sessionStorage.getItem(PROMO_KEY) ?? "");
  const [applied, setApplied] = useState<PricePreview | null>(null);
  const [promoError, setPromoError] = useState("");
  const autoTried = useRef(false);

  const price = tour.costFrom ?? 0;
  // seatsLeft comes from the single-tour endpoint (null = no group-size limit)
  const seatsLeft = typeof tour.seatsLeft === "number" ? tour.seatsLeft : null;
  const soldOut = seatsLeft === 0;
  const maxTravelers = Math.max(1, Math.min(tour.maxGuest ?? MAX_PER_BOOKING, MAX_PER_BOOKING, seatsLeft ?? MAX_PER_BOOKING));
  const subtotal = price * travelers;
  // the server recalculates this on booking; this is only the preview
  const discount = applied?.coupon ? applied.discount : 0;
  const total = subtotal - discount;
  const departed = !isUpcoming(tour);
  const bookable = price > 0 && !departed && !soldOut;

  const checkCode = async (value: string, quiet = false) => {
    const c = value.trim();
    if (!c) return;
    setPromoError("");
    try {
      const res = await applyCoupon.mutateAsync({ code: c, tour: tour._id, guestCount: travelers });
      setApplied(res);
      if (!quiet) toast.success(`${res.coupon?.code} applied`, { description: `You save ${formatBDT(res.discount)}` });
    } catch (e) {
      setApplied(null);
      if (!quiet) setPromoError(errorMessage(e));
    }
  };

  // a code copied on the Offers page is tried once, quietly
  useEffect(() => {
    if (autoTried.current || !code || !price) return;
    autoTried.current = true;
    void checkCode(code, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [price]);

  // group size changed: re-check the applied code (caps and minimum spend depend on it)
  useEffect(() => {
    if (applied?.coupon) void checkCode(applied.coupon.code, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [travelers]);

  // one detail card per extra traveler, keeping what was already typed
  useEffect(() => {
    setCoTravelers((list) => Array.from({ length: travelers - 1 }, (_, i) => list[i] ?? emptyTraveler()));
    setCtErrors({});
  }, [travelers]);

  const removeCode = () => {
    setApplied(null);
    setCode("");
    setPromoError("");
    sessionStorage.removeItem(PROMO_KEY);
  };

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
    if (needsId) {
      toast.info(idStatus === "pending" ? "Your ID is still being checked" : "Please verify your ID first", {
        description: idStatus === "pending" ? "You can book as soon as it's approved." : "Upload your NID and a selfie — it takes two minutes.",
      });
      if (idStatus !== "pending") navigate("/account/verification");
      return;
    }
    setConfirmOpen(true);
  };

  const confirm = async () => {
    const errs = checkCoTravelers(coTravelers, tour.minAge);
    setCtErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("Please complete every traveler's details");
      return;
    }
    try {
      const { paymentUrl, paymentError } = await createBooking.mutateAsync({
        tour: tour._id,
        guestCount: travelers,
        couponCode: applied?.coupon?.code,
        coTravelers: coTravelers.map((t) => ({ ...t, name: t.name.trim(), phone: t.phone?.trim() || undefined, idNumber: t.idNumber?.trim() || undefined })),
      });
      sessionStorage.removeItem(PROMO_KEY);
      if (!paymentUrl) {
        // booking is saved and the seats are held; only the payment page couldn't open
        setConfirmOpen(false);
        toast.warning("Booking saved — payment not started yet", {
          description: `${paymentError ?? "The payment gateway is unavailable."} Pay from My bookings when it's back; your seats are held.`,
          duration: 10000,
        });
        navigate("/account/bookings");
        return;
      }
      toast.success("Booking created", { description: "Redirecting you to SSLCommerz to pay securely…" });
      window.location.href = paymentUrl; // SSLCommerz redirects back to /payment/success|fail|cancel
    } catch (e) {
      if (e instanceof ApiError && e.code === "PROFILE_INCOMPLETE") {
        setConfirmOpen(false);
        setProfileOpen(true);
        return;
      }
      if (e instanceof ApiError && e.code === "IDENTITY_REQUIRED") {
        setConfirmOpen(false);
        toast.info("ID verification needed", { description: e.message, action: { label: "Verify now", onClick: () => navigate("/account/verification") } });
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

        {bookable && (
          <div className="mt-4">
            {applied?.coupon ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-3 py-2 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <TicketPercent className="size-4 shrink-0 text-primary" />
                  <span className="truncate"><span className="font-mono font-semibold">{applied.coupon.code}</span> <span className="text-muted-foreground">{applied.coupon.title}</span></span>
                </span>
                <button type="button" onClick={removeCode} aria-label="Remove promo code" className="rounded p-0.5 text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
              </div>
            ) : promoOpen ? (
              <form
                className="space-y-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void checkCode(code);
                }}
              >
                <div className="flex gap-2">
                  <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Promo code" aria-label="Promo code" maxLength={20} className="font-mono uppercase" autoFocus={!code} />
                  <Button type="submit" variant="outline" disabled={!code.trim() || applyCoupon.isPending}>
                    {applyCoupon.isPending ? <Loader2 className="animate-spin" /> : "Apply"}
                  </Button>
                </div>
                {promoError && <p className="text-xs text-destructive">{promoError}</p>}
              </form>
            ) : (
              <button type="button" onClick={() => setPromoOpen(true)} className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                <TicketPercent className="size-4" /> Have a promo code?
              </button>
            )}
          </div>
        )}

        <div className="mt-5 space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>{formatBDT(price)} × {travelers}</span>
            <span className="tabular">{formatBDT(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between font-medium text-success">
              <span>Discount ({applied?.coupon?.code})</span>
              <span className="tabular">− {formatBDT(discount)}</span>
            </div>
          )}
          <Separator />
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span className="tabular">{formatBDT(total)}</span>
          </div>
        </div>

        {bookable && user && needsId && (
          <p className="mt-5 flex items-start gap-2 rounded-xl bg-warning/10 p-3 text-xs text-foreground">
            <IdCard className="mt-0.5 size-4 shrink-0 text-warning" />
            {idStatus === "pending"
              ? "Your ID is being checked. You can book once it's approved."
              : "This agency checks every traveler's ID. Verify your NID and selfie before booking."}
          </p>
        )}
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
        <DialogContent className={cn("max-h-[92svh] overflow-y-auto rounded-2xl", travelers > 1 ? "sm:max-w-lg" : "sm:max-w-md")}>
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
            {discount > 0 && (
              <div className="flex justify-between text-success">
                <span>Promo {applied?.coupon?.code}</span>
                <span className="tabular">− {formatBDT(discount)}</span>
              </div>
            )}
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
          {travelers > 1 && (
            <div className="space-y-2">
              <div>
                <div className="text-sm font-medium">Who's travelling with you?</div>
                <p className="text-xs text-muted-foreground">
                  Your guide and the hotels need everyone's name.{tour.minAge ? ` This tour is for ages ${tour.minAge}+.` : ""}
                </p>
              </div>
              <CoTravelersFields value={coTravelers} onChange={setCoTravelers} errors={ctErrors} />
            </div>
          )}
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
