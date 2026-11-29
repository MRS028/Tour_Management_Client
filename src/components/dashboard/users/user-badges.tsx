import { StatusBadge } from "@/components/dashboard/status-badge";
import type { AccountStatus, Role } from "@/types/api";
import { ROLE_LABEL, ROLE_TONE, STATUS_TONE, titleCase } from "./user-meta";

export function RoleBadge({ role }: { role: Role }) {
  return <StatusBadge status={ROLE_LABEL[role]} tone={ROLE_TONE[role]} dot={false} />;
}

export function AccountStatusBadge({ status = "ACTIVE" }: { status?: AccountStatus }) {
  return <StatusBadge status={titleCase(status)} tone={STATUS_TONE[status]} />;
}

export function VerifiedBadge({ verified }: { verified?: boolean }) {
  return verified ? <StatusBadge status="Verified" tone="success" dot={false} /> : <StatusBadge status="Unverified" tone="warning" dot={false} />;
}
