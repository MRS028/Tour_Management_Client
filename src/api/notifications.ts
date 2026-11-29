import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import type { AppNotification } from "@/types/api";

export const notificationKeys = { all: ["notifications"] as const };

/** GET /notification → latest notifications + unread count (live-updated by the socket). */
export function useNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: notificationKeys.all,
    queryFn: async () => (await api<{ items: AppNotification[]; unread: number }>("/notification", { params: { limit: 20 } })).data,
    enabled: !!user,
    staleTime: 60 * 1000,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => api(`/notification/${id}/read`, { method: "PATCH" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => api("/notification/read-all", { method: "PATCH" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}
