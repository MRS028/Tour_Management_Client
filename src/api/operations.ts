import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Departure, Hotel, ListParams, Vehicle, VehicleStatus } from "@/types/api";

export const opsKeys = {
  vehicles: (p: ListParams) => ["vehicles", p] as const,
  departures: ["vehicles", "departures"] as const,
  hotels: (p: ListParams) => ["hotels", p] as const,
};

export type VehicleInput = Partial<Omit<Vehicle, "_id" | "tours">> & { tours?: string[] };
export type HotelInput = Partial<Omit<Hotel, "_id" | "tours" | "division">> & { tours?: string[]; division?: string };

export function useVehicles(params: ListParams) {
  return useQuery({
    queryKey: opsKeys.vehicles(params),
    queryFn: async () =>
      (await api<{ items: Vehicle[]; stats: { total: number; seats: number; byStatus: Record<VehicleStatus, number> } }>("/vehicle", { params })).data,
    placeholderData: keepPreviousData,
  });
}

export function useDepartures(days = 30) {
  return useQuery({
    queryKey: [...opsKeys.departures, days],
    queryFn: async () => (await api<Departure[]>("/vehicle/departures", { params: { days } })).data,
  });
}

export function useSaveVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: VehicleInput & { id?: string }) =>
      (await api<Vehicle>(id ? `/vehicle/${id}` : "/vehicle", { method: id ? "PATCH" : "POST", body })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicles"] }),
  });
}

export function useDeleteVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => api(`/vehicle/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicles"] }),
  });
}

export function useHotels(params: ListParams) {
  return useQuery({
    queryKey: opsKeys.hotels(params),
    queryFn: async () =>
      (await api<{ items: Hotel[]; stats: { total: number; active: number; rooms: number; expiringSoon: number } }>("/hotel", { params })).data,
    placeholderData: keepPreviousData,
  });
}

export function useSaveHotel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: HotelInput & { id?: string }) =>
      (await api<Hotel>(id ? `/hotel/${id}` : "/hotel", { method: id ? "PATCH" : "POST", body })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hotels"] });
      qc.invalidateQueries({ queryKey: ["tours"] }); // tour pages show partner stays
    },
  });
}

export function useDeleteHotel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => api(`/hotel/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["hotels"] }),
  });
}
