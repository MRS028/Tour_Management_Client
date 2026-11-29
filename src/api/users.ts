import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, toFormData } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import type { ListParams, Paginated, Stats, User } from "@/types/api";

export const userKeys = {
  all: ["users"] as const,
  list: (params: ListParams) => ["users", "list", params] as const,
};

/** GET /user/all-users (admin) — searchTerm, role, isActive, sort, page, limit */
export function useUsers(params: ListParams = {}) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: async (): Promise<Paginated<User>> => {
      const res = await api<User[]>("/user/all-users", { params });
      return { data: res.data, meta: res.meta! };
    },
    placeholderData: keepPreviousData,
  });
}

/** PATCH /user/:id — JSON, or multipart when an avatar file is included */
export function useUpdateUser() {
  const qc = useQueryClient();
  const { user, refreshUser } = useAuth();
  return useMutation({
    mutationFn: async ({ id, data, avatar }: { id: string; data: Partial<User>; avatar?: File | null }) => {
      const body = avatar ? toFormData({ ...data }, { field: "file", files: [avatar] }) : data;
      return (await api<User>(`/user/${id}`, { method: "PATCH", body })).data;
    },
    onSuccess: async (updated) => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      if (updated._id === user?._id) await refreshUser(); // keep navbar/profile in sync
    },
  });
}

/** POST /auth/reset-password — change the signed-in user's password */
export function useChangePassword() {
  return useMutation({
    mutationFn: async (input: { oldPassword?: string; newPassword: string }) =>
      api("/auth/reset-password", { method: "POST", body: input }),
  });
}

/** GET /stats (admin) */
export function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: async () => (await api<Stats>("/stats")).data,
    refetchInterval: 60 * 1000,
  });
}
