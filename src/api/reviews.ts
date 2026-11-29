import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { tourKeys } from "@/api/tours";
import type { ListParams, Review, ReviewAdminStats, ReviewSummary } from "@/types/api";

export const reviewKeys = {
  all: ["reviews"] as const,
  tour: (tourId: string, page: number) => ["reviews", "tour", tourId, page] as const,
  mine: ["reviews", "mine"] as const,
  admin: (params: ListParams) => ["reviews", "admin", params] as const,
};

/** GET /review/tour/:tourId → published reviews + star breakdown (public). */
export function useTourReviews(tourId?: string, page = 1) {
  return useQuery({
    queryKey: reviewKeys.tour(tourId ?? "", page),
    queryFn: async () => {
      const res = await api<{ items: Review[]; summary: ReviewSummary }>(`/review/tour/${tourId}`, { params: { page, limit: 6 } });
      return { ...res.data, meta: res.meta };
    },
    enabled: !!tourId,
    placeholderData: keepPreviousData,
  });
}

/** GET /review/me → the signed-in traveler's reviews. */
export function useMyReviews() {
  const { user } = useAuth();
  return useQuery({
    queryKey: reviewKeys.mine,
    queryFn: async () => (await api<Review[]>("/review/me")).data,
    enabled: !!user,
  });
}

/** GET /review (admin). */
export function useAdminReviews(params: ListParams) {
  return useQuery({
    queryKey: reviewKeys.admin(params),
    queryFn: async () => {
      const res = await api<{ items: Review[]; stats: ReviewAdminStats }>("/review", { params });
      return { ...res.data, meta: res.meta };
    },
    placeholderData: keepPreviousData,
  });
}

function useInvalidateReviews() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: reviewKeys.all });
    // tour cards and the detail page show the average rating
    qc.invalidateQueries({ queryKey: tourKeys.all });
  };
}

export function useCreateReview() {
  const invalidate = useInvalidateReviews();
  return useMutation({
    mutationFn: async (body: { booking: string; rating: number; comment: string }) => (await api<Review>("/review", { method: "POST", body })).data,
    onSuccess: invalidate,
  });
}

export function useUpdateReview() {
  const invalidate = useInvalidateReviews();
  return useMutation({
    mutationFn: async ({ id, ...body }: { id: string; rating: number; comment: string }) =>
      (await api<Review>(`/review/${id}`, { method: "PATCH", body })).data,
    onSuccess: invalidate,
  });
}

export function useDeleteReview() {
  const invalidate = useInvalidateReviews();
  return useMutation({
    mutationFn: async (id: string) => api(`/review/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

/** Admin: { status } to hide/publish, { reply } to answer ("" removes the reply). */
export function useModerateReview() {
  const invalidate = useInvalidateReviews();
  return useMutation({
    mutationFn: async ({ id, ...body }: { id: string; status?: "published" | "hidden"; reply?: string }) =>
      (await api<Review>(`/review/${id}/moderate`, { method: "PATCH", body })).data,
    onSuccess: invalidate,
  });
}

/** GET /review/latest — recent 4–5★ reviews with real text (home page). */
export function useLatestReviews(limit = 3) {
  return useQuery({
    queryKey: [...reviewKeys.all, "latest", limit],
    queryFn: async () => (await api<Review[]>("/review/latest", { params: { limit } })).data,
    staleTime: 5 * 60 * 1000,
  });
}
