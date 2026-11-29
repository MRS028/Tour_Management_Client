import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@/types/api";

export type VerificationMode = "off" | "optional" | "required";
export type IdentityStatus = "none" | "pending" | "approved" | "rejected";

export interface MyIdentity {
  mode: VerificationMode;
  status: IdentityStatus;
  /** masked, e.g. ••••••7890 */
  nidNumber?: string;
  submittedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface IdentityRow extends Pick<User, "_id" | "name" | "email" | "phone" | "picture" | "role"> {
  identity: { status: IdentityStatus; submittedAt?: string; reviewedAt?: string; rejectionReason?: string; reviewedBy?: { name: string } | null };
}

export interface IdentityDetail {
  user: Pick<User, "_id" | "name" | "email" | "phone" | "address" | "picture" | "createdAt">;
  identity: { status: IdentityStatus; nidNumber?: string; submittedAt?: string; reviewedAt?: string; rejectionReason?: string; reviewedBy?: { name: string } | null };
  /** links that stop working after `expiresInSeconds` */
  images: { nidFront: string | null; nidBack: string | null; selfie: string | null };
  expiresInSeconds: number;
}

const keys = {
  me: ["identity", "me"] as const,
  list: (status: string, page: number) => ["identity", "list", status, page] as const,
  detail: (id: string) => ["identity", "detail", id] as const,
};

/** GET /identity/me — my status and the mode the agency has chosen */
export function useMyIdentity() {
  const { user } = useAuth();
  return useQuery({ queryKey: keys.me, queryFn: async () => (await api<MyIdentity>("/identity/me")).data, enabled: !!user });
}

export function useSubmitIdentity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { nidNumber: string; nidFront: File; nidBack: File; selfie: File }) => {
      const form = new FormData();
      form.append("nidNumber", input.nidNumber);
      form.append("nidFront", input.nidFront);
      form.append("nidBack", input.nidBack);
      form.append("selfie", input.selfie);
      return (await api<MyIdentity>("/identity", { method: "POST", body: form })).data;
    },
    onSuccess: (data) => qc.setQueryData(keys.me, data),
  });
}

/** GET /identity?status= — admin review queue */
export function useIdentityQueue(status: IdentityStatus, page = 1) {
  return useQuery({
    queryKey: keys.list(status, page),
    queryFn: async () => {
      const res = await api<IdentityRow[]>("/identity", { params: { status, page, limit: 20 } });
      return { items: res.data, meta: res.meta as (typeof res.meta & { counts?: Partial<Record<IdentityStatus, number>> }) | undefined };
    },
    placeholderData: keepPreviousData,
  });
}

/** GET /identity/:userId — documents with short-lived links (admin; every view is audited) */
export function useIdentityDetail(userId: string | null) {
  return useQuery({
    queryKey: keys.detail(userId ?? ""),
    queryFn: async () => (await api<IdentityDetail>(`/identity/${userId}`)).data,
    enabled: !!userId,
    // the image links expire after 10 minutes; fetch fresh ones well before that
    staleTime: 5 * 60 * 1000,
    gcTime: 0,
  });
}

export function useReviewIdentity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, decision, reason }: { userId: string; decision: "approve" | "reject"; reason?: string }) =>
      (await api<{ status: IdentityStatus }>(`/identity/${userId}/review`, { method: "PATCH", body: { decision, reason } })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["identity"] }),
  });
}
