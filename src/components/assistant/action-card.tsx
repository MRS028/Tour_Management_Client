import { useState } from "react";
import { Link, useLocation } from "react-router";
import { CalendarDays, CheckCircle2, CreditCard, Loader2, LogIn, Mail, Ticket, UserRound, Users, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCreateBooking, useInitPayment, useUpdateBookingStatus } from "@/api/bookings";
import { PROMO_KEY } from "@/api/coupons";
import { useUpdateUser } from "@/api/users";
import { api, ApiError, errorMessage } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";

/** Mirrors AssistantAction in the backend (assistant.actions.ts). */
export type AssistantAction =
  | { type: "signin"; reason: string }
  | { type: "book"; tourId: string; slug: string; title: string; travelers: number; pricePerPerson: number; subtotal?: number; discount?: number; couponCode?: string; total: number; startDate?: string; seatsLeft: number | null }
  | { type: "pay"; bookingId: string; reference: string; title: string; amount: number }
  | { type: "cancel"; bookingId: string; reference: string; title: string }
  | { type: "profile"; userId: string; phone?: string; address?: string }
  | { type: "message"; topic: string; message: string; name: string; email: string };

/**
 * A proposal from the assistant. Nothing happens until the traveler presses the button, which
 * calls the same authenticated API as the rest of the site.
 */
export function ActionCard({ action, onDone }: { action: AssistantAction; onDone: (note: string) => void }) {
  const location = useLocation();
  const createBooking = useCreateBooking();
  const initPayment = useInitPayment();
  const updateStatus = useUpdateBookingStatus();
  const updateUser = useUpdateUser();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  const run = async (fn: () => Promise<string | void>) => {
    setState("busy");
    setError("");
    try {
      const note = await fn();
      setState("done");
      if (note) onDone(note);
    } catch (e) {
      setState("idle");
      setError(e instanceof ApiError && e.code === "PROFILE_INCOMPLETE" ? "Add your phone and address first — tell me them here and I'll save them." : errorMessage(e));
    }
  };

  const busy = state === "busy";
  const shell = (icon: React.ReactNode, title: React.ReactNode, body: React.ReactNode, button: React.ReactNode) => (
    <div className="rounded-xl border bg-background p-3">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</span>
        <div className="min-w-0 flex-1">
          <div className="font-medium">{title}</div>
          <div className="mt-0.5 space-y-0.5 text-xs text-muted-foreground">{body}</div>
        </div>
      </div>
      <div className="mt-3">
        {state === "done" ? (
          <p className="flex items-center gap-1.5 text-sm font-medium text-success"><CheckCircle2 className="size-4" /> Done</p>
        ) : (
          button
        )}
        {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
      </div>
    </div>
  );

  switch (action.type) {
    case "signin":
      return shell(
        <LogIn className="size-4" />,
        "Sign in to continue",
        <p>You need an account {action.reason}. Your chat stays here.</p>,
        <Button asChild size="sm" className="w-full">
          <Link to="/login" state={{ from: location.pathname }}>Sign in</Link>
        </Button>,
      );

    case "book":
      return shell(
        <Ticket className="size-4" />,
        action.title,
        <>
          {action.startDate && <p className="flex items-center gap-1.5"><CalendarDays className="size-3" /> {formatDate(action.startDate)}</p>}
          <p className="flex items-center gap-1.5"><Users className="size-3" /> {action.travelers} traveler{action.travelers > 1 && "s"} × {formatBDT(action.pricePerPerson)}</p>
          {!!action.discount && <p className="font-medium text-success">{action.couponCode}: − {formatBDT(action.discount)}</p>}
          {action.seatsLeft !== null && action.seatsLeft <= 5 && <p className="font-medium text-warning">Only {action.seatsLeft} seats left</p>}
        </>,
        action.travelers > 1 ? (
          <Button asChild size="sm" className="w-full">
            <Link to={`/tours/${action.slug}?travelers=${action.travelers}`} onClick={() => action.couponCode && sessionStorage.setItem(PROMO_KEY, action.couponCode)}>
              <Users /> Add travelers' details
            </Link>
          </Button>
        ) : (
        <Button
          size="sm"
          className="w-full"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const { paymentUrl } = await createBooking.mutateAsync({ tour: action.tourId, guestCount: action.travelers, couponCode: action.couponCode });
              if (!paymentUrl) return "Booked — the payment gateway is down, so I'll pay from My bookings when it's back.";
              window.location.href = paymentUrl; // SSLCommerz brings them back to /payment/success|fail|cancel
            })
          }
        >
          {busy ? <Loader2 className="animate-spin" /> : <CreditCard />} Confirm & pay {formatBDT(action.total)}
        </Button>
        ),
      );

    case "pay":
      return shell(
        <CreditCard className="size-4" />,
        `Pay for ${action.reference}`,
        <p>{action.title}</p>,
        <Button
          size="sm"
          className="w-full"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const { paymentUrl } = await initPayment.mutateAsync(action.bookingId);
              window.location.href = paymentUrl;
            })
          }
        >
          {busy ? <Loader2 className="animate-spin" /> : <CreditCard />} Pay {formatBDT(action.amount)} now
        </Button>,
      );

    case "cancel":
      return shell(
        <XCircle className="size-4" />,
        `Cancel ${action.reference}?`,
        <p>{action.title}. This unpaid booking will be cancelled and the seats released.</p>,
        <Button
          size="sm"
          variant="outline"
          className="w-full text-destructive hover:text-destructive"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await updateStatus.mutateAsync({ id: action.bookingId, status: "cancelled" });
              return `Cancelled ${action.reference}.`;
            })
          }
        >
          {busy ? <Loader2 className="animate-spin" /> : <XCircle />} Cancel booking
        </Button>,
      );

    case "profile":
      return shell(
        <UserRound className="size-4" />,
        "Save to your profile",
        <>
          {action.phone && <p>Phone: {action.phone}</p>}
          {action.address && <p>Address: {action.address}</p>}
        </>,
        <Button
          size="sm"
          className="w-full"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await updateUser.mutateAsync({ id: action.userId, data: { ...(action.phone && { phone: action.phone }), ...(action.address && { address: action.address }) } });
              return "Saved my phone and address.";
            })
          }
        >
          {busy && <Loader2 className="animate-spin" />} Save
        </Button>,
      );

    case "message":
      return shell(
        <Mail className="size-4" />,
        `Message to planners: ${action.topic}`,
        <p className="line-clamp-4 whitespace-pre-line">{action.message}</p>,
        <Button
          size="sm"
          className="w-full"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await api("/inquiry", { method: "POST", body: { name: action.name, email: action.email, topic: action.topic, message: action.message } });
              return `Sent my message to the planners. They'll reply to ${action.email}.`;
            })
          }
        >
          {busy ? <Loader2 className="animate-spin" /> : <Mail />} Send message
        </Button>,
      );
  }
}
