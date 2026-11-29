import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Booking, BookingStatus, CoTraveler, ListParams, Paginated } from "@/types/api";

export const bookingKeys = {
  all: ["bookings"] as const,
  mine: ["bookings", "mine"] as const,
  list: (params: ListParams) => ["bookings", "list", params] as const,
  detail: (id: string) => ["bookings", "detail", id] as const,
};

/** GET /booking/my-bookings */
export function useMyBookings(enabled = true) {
  return useQuery({
    queryKey: bookingKeys.mine,
    queryFn: async () => (await api<Booking[]>("/booking/my-bookings")).data,
    enabled,
  });
}

/** GET /booking (admin) — status filter, sort, page, limit */
export function useAllBookings(params: ListParams = {}) {
  return useQuery({
    queryKey: bookingKeys.list(params),
    queryFn: async (): Promise<Paginated<Booking>> => {
      const res = await api<Booking[]>("/booking", { params });
      return { data: res.data, meta: res.meta! };
    },
    placeholderData: keepPreviousData,
  });
}

/** GET /booking/:id */
export function useBooking(id?: string) {
  return useQuery({
    queryKey: bookingKeys.detail(id ?? ""),
    queryFn: async () => (await api<Booking>(`/booking/${id}`)).data,
    enabled: !!id,
  });
}

const useInvalidateBookings = () => {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: bookingKeys.all });
    qc.invalidateQueries({ queryKey: ["stats"] });
  };
};

/** POST /booking → { booking, paymentUrl } */
export function useCreateBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: async (input: { tour: string; guestCount: number; couponCode?: string; coTravelers?: CoTraveler[] }) =>
      (await api<{ booking: Booking; paymentUrl: string | null; paymentError?: string }>("/booking", { method: "POST", body: input })).data,
    onSuccess: invalidate,
  });
}

/** PATCH /booking/:id/status — users may only cancel their own */
export function useUpdateBookingStatus() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: BookingStatus }) =>
      (await api<Booking>(`/booking/${id}/status`, { method: "PATCH", body: { status } })).data,
    onSuccess: invalidate,
  });
}

/** POST /payment/refund/:bookingId (admin) — refunds through SSLCommerz and cancels the booking */
export function useRefundBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: async ({ id, amount, remarks }: { id: string; amount?: number; remarks: string }) =>
      (await api(`/payment/refund/${id}`, { method: "POST", body: { amount, remarks } })).data,
    onSuccess: invalidate,
  });
}

/** GET /payment/refund/:bookingId/status (admin) — asks SSLCommerz for the latest status */
export function useRefreshRefund() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: async (id: string) => api<{ refund?: { status: string } }>(`/payment/refund/${id}/status`),
    onSuccess: invalidate,
  });
}

/** POST /payment/init-payment/:bookingId → { paymentUrl } (pay or retry) */
export function useInitPayment() {
  return useMutation({
    mutationFn: async (bookingId: string) =>
      (await api<{ paymentUrl: string }>(`/payment/init-payment/${bookingId}`, { method: "POST" })).data,
  });
}
