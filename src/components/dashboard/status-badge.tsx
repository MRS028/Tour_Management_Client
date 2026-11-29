import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type Tone = "success" | "warning" | "danger" | "info" | "primary" | "neutral";

const toneClasses: Record<Tone, string> = {
  success: "border-success/20 bg-success/10 text-success",
  warning: "border-warning/25 bg-warning/10 text-warning",
  danger: "border-destructive/20 bg-destructive/10 text-destructive",
  info: "border-info/20 bg-info/10 text-info",
  primary: "border-primary/20 bg-primary/10 text-primary",
  neutral: "border-border bg-muted text-muted-foreground",
};

/** Every status string used in the app mapped to one semantic tone. */
const statusTone: Record<string, Tone> = {
  // bookings
  Confirmed: "success",
  Completed: "primary",
  Pending: "warning",
  Cancelled: "danger",
  // payments
  Paid: "success",
  Refunded: "neutral",
  Failed: "danger",
  // tours
  Active: "success",
  Draft: "neutral",
  "Sold Out": "warning",
  Archived: "neutral",
  // people
  Inactive: "neutral",
  Blocked: "danger",
  Available: "success",
  "On Tour": "info",
  "On Leave": "warning",
  // ops
  Operational: "success",
  Maintenance: "warning",
  "In Service": "info",
  Published: "success",
  Flagged: "danger",
};

interface StatusBadgeProps {
  status: string;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}

export function StatusBadge({ status, tone, dot = true, className }: StatusBadgeProps) {
  const resolved = tone ?? statusTone[status] ?? "neutral";
  return (
    <Badge variant="outline" className={cn("gap-1.5 rounded-full font-medium", toneClasses[resolved], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {status}
    </Badge>
  );
}
