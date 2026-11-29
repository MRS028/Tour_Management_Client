import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Coupon, PricePreview, PublicOffer } from "@/types/api";

export type CouponInput = Partial<Omit<Coupon, "_id" | "tours" | "divisions" | "uses" | "discountGiven">> & { tours?: string[]; divisions?: string[] };

/** GET /coupon/offers — running public offers */
export function useOffers() {
  return useQuery({
    queryKey: ["offers"],
    queryFn: async () => (await api<PublicOffer[]>("/coupon/offers")).data,
    staleTime: 5 * 60 * 1000,
  });
}

/** POST /coupon/apply — price preview for a tour, group size and code */
export function useApplyCoupon() {
  return useMutation({
    mutationFn: async (input: { code: string; tour: string; guestCount: number }) => (await api<PricePreview>("/coupon/apply", { method: "POST", body: input })).data,
  });
}

/** GET /coupon (admin) */
export function useCoupons() {
  return useQuery({ queryKey: ["coupons"], queryFn: async () => (await api<Coupon[]>("/coupon")).data });
}

export function useSaveCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: CouponInput & { id?: string }) => (await api<Coupon>(id ? `/coupon/${id}` : "/coupon", { method: id ? "PATCH" : "POST", body })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["coupons"] });
      qc.invalidateQueries({ queryKey: ["offers"] });
    },
  });
}

export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => api(`/coupon/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["coupons"] });
      qc.invalidateQueries({ queryKey: ["offers"] });
    },
  });
}

/** "15% off (up to ৳2,500)" / "৳1,000 off" */
export const describeDiscount = (c: Pick<Coupon, "type" | "value" | "maxDiscount">) =>
  c.type === "percent"
    ? `${c.value}% off${c.maxDiscount ? ` (up to ৳${c.maxDiscount.toLocaleString("en-IN")})` : ""}`
    : `৳${c.value.toLocaleString("en-IN")} off`;

/** sessionStorage key: a code chosen on the Offers page, pre-filled in the booking panel */
export const PROMO_KEY = "tourpro-promo";
