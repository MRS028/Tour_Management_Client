import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import type { NotificationType } from "@/types/api";
import type { VerificationMode } from "./identity";

export interface CompanySettings {
  name: string;
  legalName?: string;
  tagline?: string;
  email: string;
  phone: string;
  address: string;
  website?: string;
  supportHours?: string;
}

export interface BillingSettings {
  invoicePrefix: string;
  vatRegistrationNo?: string;
  tradeLicenseNo?: string;
  invoiceNote?: string;
}

export interface AdminSettings {
  company: CompanySettings;
  billing: BillingSettings;
  verification: { mode: VerificationMode };
  gateway: {
    provider: string;
    mode: "sandbox" | "live";
    storeId: string | null;
    ipnConfigured: boolean;
    lastPaymentAt: string | null;
    thisMonth: { collected: number; payments: number; discounts: number };
  };
  services: { email: string; aiAssistant: string };
}

/** GET /settings/public — company contact details (footer, contact page) */
export function usePublicCompany() {
  return useQuery({
    queryKey: ["settings", "public"],
    queryFn: async () => (await api<Omit<CompanySettings, "legalName"> & { verificationMode: VerificationMode }>("/settings/public")).data,
    staleTime: 10 * 60 * 1000,
  });
}

/** GET /settings (admin) */
export function useAdminSettings() {
  return useQuery({ queryKey: ["settings", "admin"], queryFn: async () => (await api<AdminSettings>("/settings")).data });
}

export function useSaveCompany() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CompanySettings) => (await api<CompanySettings>("/settings/company", { method: "PATCH", body })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });
}

export function useSaveBilling() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: BillingSettings) => (await api<BillingSettings>("/settings/billing", { method: "PATCH", body })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });
}

/** PATCH /settings/verification — off | optional | required (admins) */
export function useSaveVerification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (mode: VerificationMode) => (await api<{ mode: VerificationMode }>("/settings/verification", { method: "PATCH", body: { mode } })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings"] });
      qc.invalidateQueries({ queryKey: ["identity"] });
    },
  });
}

/** GET /notification/preferences — muted notification types of the signed-in user */
export function useNotificationPrefs() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["notification-prefs"],
    queryFn: async () => (await api<{ muted: NotificationType[]; types: NotificationType[] }>("/notification/preferences")).data,
    enabled: !!user,
  });
}

export function useSaveNotificationPrefs() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (muted: NotificationType[]) => (await api<{ muted: NotificationType[] }>("/notification/preferences", { method: "PATCH", body: { muted } })).data,
    onSuccess: (data) => qc.setQueryData(["notification-prefs"], (old: { types: NotificationType[] } | undefined) => ({ types: old?.types ?? [], ...data })),
  });
}
