import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Inquiry, InquiryStatus, ListParams } from "@/types/api";

export const inquiryKeys = {
  all: ["inquiries"] as const,
  list: (params: ListParams) => ["inquiries", params] as const,
};

/** GET /inquiry (admin inbox). */
export function useInquiries(params: ListParams) {
  return useQuery({
    queryKey: inquiryKeys.list(params),
    queryFn: async () => {
      const res = await api<{ items: Inquiry[]; byStatus: Record<InquiryStatus, number> }>("/inquiry", { params });
      return { ...res.data, meta: res.meta };
    },
    placeholderData: keepPreviousData,
  });
}

export function useSetInquiryStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: InquiryStatus }) => (await api<Inquiry>(`/inquiry/${id}`, { method: "PATCH", body: { status } })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: inquiryKeys.all }),
  });
}

export function useReplyInquiry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reply }: { id: string; reply: string }) => (await api<Inquiry>(`/inquiry/${id}/reply`, { method: "POST", body: { reply } })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: inquiryKeys.all }),
  });
}

export function useDeleteInquiry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => api(`/inquiry/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: inquiryKeys.all }),
  });
}
