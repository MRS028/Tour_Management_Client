import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, toFormData } from "@/lib/api";
import type { GuideTour, ListParams, Paginated, Tour, TourType } from "@/types/api";

export const tourKeys = {
  all: ["tours"] as const,
  list: (params: ListParams) => ["tours", "list", params] as const,
  detail: (slug: string) => ["tours", "detail", slug] as const,
  types: (params: ListParams = {}) => ["tour-types", params] as const,
};

/* -------------------------------- queries -------------------------------- */

/** GET /tour — searchTerm, division, tourType, minPrice, maxPrice, sort, page, limit */
export function useTours(params: ListParams = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: tourKeys.list(params),
    queryFn: async (): Promise<Paginated<Tour>> => {
      const res = await api<Tour[]>("/tour", { params });
      return { data: res.data, meta: res.meta! };
    },
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

/** GET /tour/:slug */
export function useTour(slug?: string) {
  return useQuery({
    queryKey: tourKeys.detail(slug ?? ""),
    queryFn: async () => (await api<Tour>(`/tour/${slug}`)).data,
    enabled: !!slug,
    retry: (count, error) => (error as { status?: number }).status !== 404 && count < 2,
  });
}

/** GET /tour/guide/my-tours — tours the signed-in guide leads, with travelers */
export function useMyGuideTours() {
  return useQuery({
    queryKey: [...tourKeys.all, "guide", "mine"],
    queryFn: async () => (await api<GuideTour[]>("/tour/guide/my-tours")).data,
  });
}

/** PUT /tour/:id/guides (admin) */
export function useSetTourGuides() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, guides }: { id: string; guides: string[] }) => (await api<Tour>(`/tour/${id}/guides`, { method: "PUT", body: { guides } })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: tourKeys.all }),
  });
}

/** GET /tour/tour-types */
export function useTourTypes(params: ListParams = { limit: 100, sort: "name" }) {
  return useQuery({
    queryKey: tourKeys.types(params),
    queryFn: async () => (await api<TourType[]>("/tour/tour-types", { params })).data,
    staleTime: 5 * 60 * 1000,
  });
}

/* ------------------------------- mutations ------------------------------- */

export interface TourInput {
  title: string;
  description?: string;
  location?: string;
  costFrom?: number;
  startDate?: string;
  endDate?: string;
  departureLocation?: string;
  arrivalLocation?: string;
  included?: string[];
  excluded?: string[];
  amenities?: string[];
  tourPlan?: string[];
  maxGuest?: number;
  minAge?: number;
  division: string;
  tourType: string;
  deleteImages?: string[];
}

const useInvalidateTours = () => {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: tourKeys.all });
    qc.invalidateQueries({ queryKey: ["tour-types"] });
    qc.invalidateQueries({ queryKey: ["divisions"] });
    qc.invalidateQueries({ queryKey: ["stats"] });
  };
};

/** POST /tour/create (multipart: data + files) */
export function useCreateTour() {
  const invalidate = useInvalidateTours();
  return useMutation({
    mutationFn: async ({ data, files }: { data: TourInput; files: File[] }) =>
      (await api<Tour>("/tour/create", { method: "POST", body: toFormData({ ...data }, { field: "files", files }) })).data,
    onSuccess: invalidate,
  });
}

/** PATCH /tour/:id (multipart: data + optional new files) */
export function useUpdateTour() {
  const invalidate = useInvalidateTours();
  return useMutation({
    mutationFn: async ({ id, data, files = [] }: { id: string; data: Partial<TourInput>; files?: File[] }) =>
      (await api<Tour>(`/tour/${id}`, { method: "PATCH", body: toFormData({ ...data }, { field: "files", files }) })).data,
    onSuccess: invalidate,
  });
}

/** DELETE /tour/:id */
export function useDeleteTour() {
  const invalidate = useInvalidateTours();
  return useMutation({
    mutationFn: async (id: string) => api(`/tour/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

/** POST /tour/create-tour-type · PATCH/DELETE /tour/tour-types/:id */
export function useSaveTourType() {
  const invalidate = useInvalidateTours();
  return useMutation({
    mutationFn: async ({ id, name }: { id?: string; name: string }) =>
      id
        ? (await api<TourType>(`/tour/tour-types/${id}`, { method: "PATCH", body: { name } })).data
        : (await api<TourType>("/tour/create-tour-type", { method: "POST", body: { name } })).data,
    onSuccess: invalidate,
  });
}

export function useDeleteTourType() {
  const invalidate = useInvalidateTours();
  return useMutation({
    mutationFn: async (id: string) => api(`/tour/tour-types/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}
