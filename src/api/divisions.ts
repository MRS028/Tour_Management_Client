import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, toFormData } from "@/lib/api";
import type { Division, ListParams, Paginated } from "@/types/api";

export const divisionKeys = {
  all: ["divisions"] as const,
  list: (params: ListParams) => ["divisions", "list", params] as const,
  detail: (slug: string) => ["divisions", "detail", slug] as const,
};

/** GET /division — includes tourCount and minPrice per division */
export function useDivisions(params: ListParams = { limit: 100, sort: "name" }) {
  return useQuery({
    queryKey: divisionKeys.list(params),
    queryFn: async (): Promise<Paginated<Division>> => {
      const res = await api<Division[]>("/division", { params });
      return { data: res.data, meta: res.meta! };
    },
    staleTime: 60 * 1000,
  });
}

/** GET /division/:slug */
export function useDivision(slug?: string) {
  return useQuery({
    queryKey: divisionKeys.detail(slug ?? ""),
    queryFn: async () => (await api<Division>(`/division/${slug}`)).data,
    enabled: !!slug,
  });
}

export interface DivisionInput {
  name: string;
  description?: string;
}

/** POST /division/create · PATCH /division/:id (multipart: data + optional "file") */
export function useSaveDivision() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data, file }: { id?: string; data: DivisionInput; file?: File | null }) => {
      const body = toFormData({ ...data }, file ? { field: "file", files: [file] } : undefined);
      return id
        ? (await api<Division>(`/division/${id}`, { method: "PATCH", body })).data
        : (await api<Division>("/division/create", { method: "POST", body })).data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: divisionKeys.all }),
  });
}

/** DELETE /division/:id */
export function useDeleteDivision() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => api(`/division/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: divisionKeys.all }),
  });
}
