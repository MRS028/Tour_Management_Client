import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Role } from "@/types/api";

export interface AttentionItem {
  key: string;
  count: number;
  title: string;
  hint: string;
  link: string;
  level: "urgent" | "normal";
}

/** GET /stats/attention — what is waiting on the team */
export function useAttention() {
  return useQuery({
    queryKey: ["stats", "attention"],
    queryFn: async () => (await api<AttentionItem[]>("/stats/attention")).data,
    refetchInterval: 60_000,
  });
}

export interface AuditEntry {
  _id: string;
  actor: { _id: string; name: string; email: string; role: Role } | null;
  actorRole: Role;
  method: "POST" | "PATCH" | "PUT" | "DELETE" | "GET";
  path: string;
  action: string;
  details?: Record<string, unknown>;
  status: number;
  ip?: string;
  createdAt: string;
}

/** GET /audit — admin activity log (super admin) */
export function useAuditLog(page: number, actor?: string) {
  return useQuery({
    queryKey: ["audit", page, actor ?? ""],
    queryFn: async () => {
      const res = await api<AuditEntry[]>("/audit", { params: { page, limit: 30, actor } });
      return { items: res.data, meta: res.meta as (typeof res.meta & { totalPage?: number; total?: number }) | undefined };
    },
    placeholderData: keepPreviousData,
  });
}
