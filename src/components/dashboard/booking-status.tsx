import { StatusBadge, type Tone } from "@/components/dashboard/status-badge";
import type { BookingStatus, PaymentStatus } from "@/types/api";

const BOOKING_TONE: Record<BookingStatus, Tone> = {
  pending: "warning",
  confirmed: "success",
  completed: "primary",
  cancelled: "neutral",
  failed: "danger",
};

const PAYMENT_TONE: Record<PaymentStatus, Tone> = {
  pending: "warning",
  unpaid: "warning",
  paid: "success",
  success: "success",
  cancelled: "neutral",
  failed: "danger",
  refunded: "info",
};

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Badges for the backend's lowercase booking / payment statuses. */
export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <StatusBadge status={label(status)} tone={BOOKING_TONE[status] ?? "neutral"} />;
}

export function PaymentStatusBadge({ status }: { status?: PaymentStatus }) {
  if (!status) return <StatusBadge status="No payment" tone="neutral" dot={false} />;
  return <StatusBadge status={label(status)} tone={PAYMENT_TONE[status] ?? "neutral"} dot={false} />;
}
