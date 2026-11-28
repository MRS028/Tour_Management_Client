import { customers } from "./people";
import { tours } from "./tours";
import { MOCK_TODAY } from "@/lib/format";

export const BOOKING_STATUSES = ["Confirmed", "Pending", "Completed", "Cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PAYMENT_STATUSES = ["Paid", "Pending", "Refunded", "Failed"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_METHODS = ["Visa", "Mastercard", "PayPal", "Bank Transfer", "SSLCommerz"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface Booking {
  id: string;
  customerId: string;
  customer: string;
  customerEmail: string;
  customerAvatar: string;
  tourId: string;
  tour: string;
  destination: string;
  travelDate: string;
  bookedAt: string;
  travelers: number;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
}

/** Small seeded PRNG so mock data is identical on every reload. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seeded(42);
const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
const bookableTours = tours.filter((t) => t.status !== "Draft");

const addDays = (iso: string, days: number) => {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const bookings: Booking[] = Array.from({ length: 56 }, () => {
  const customer = pick(customers);
  const tour = pick(bookableTours);
  const travelers = 1 + Math.floor(rand() * 4);
  const bookedAt = addDays(MOCK_TODAY, -1 - Math.floor(rand() * 120));
  const travelDate = addDays(bookedAt, 14 + Math.floor(rand() * 75));

  const roll = rand();
  let status: BookingStatus;
  let paymentStatus: PaymentStatus;
  if (travelDate < MOCK_TODAY) {
    status = roll < 0.88 ? "Completed" : "Cancelled";
  } else {
    status = roll < 0.62 ? "Confirmed" : roll < 0.88 ? "Pending" : "Cancelled";
  }
  if (status === "Cancelled") paymentStatus = rand() < 0.7 ? "Refunded" : "Failed";
  else if (status === "Pending") paymentStatus = rand() < 0.8 ? "Pending" : "Failed";
  else paymentStatus = "Paid";

  return {
    id: "",
    customerId: customer.id,
    customer: customer.name,
    customerEmail: customer.email,
    customerAvatar: customer.avatar,
    tourId: tour.id,
    tour: tour.name,
    destination: tour.destination,
    travelDate,
    bookedAt,
    travelers,
    amount: tour.price * travelers,
    paymentStatus,
    paymentMethod: pick(PAYMENT_METHODS),
    status,
  };
})
  .sort((a, b) => b.bookedAt.localeCompare(a.bookedAt))
  // newest booking gets the highest id
  .map((b, i, all) => ({ ...b, id: `BK-${2005 + all.length - i}` }));
