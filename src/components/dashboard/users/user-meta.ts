import type { Tone } from "@/components/dashboard/status-badge";
import type { AccountStatus, Role } from "@/types/api";

export const ROLE_LABEL: Record<Role, string> = { SUPER_ADMIN: "Super admin", ADMIN: "Admin", GUIDE: "Guide", USER: "Traveler" };
export const ROLE_TONE: Record<Role, Tone> = { SUPER_ADMIN: "primary", ADMIN: "info", GUIDE: "warning", USER: "neutral" };
export const STATUS_TONE: Record<AccountStatus, Tone> = { ACTIVE: "success", INACTIVE: "neutral", BLOCKED: "danger" };
export const titleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
