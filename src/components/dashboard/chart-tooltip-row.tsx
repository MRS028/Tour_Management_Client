import type { ReactNode } from "react";

/** Tooltip row used by ChartTooltipContent `formatter` to show formatted values. */
export function ChartTooltipRow({ color, label, value }: { color?: string; label: ReactNode; value: ReactNode }) {
  return (
    <div className="flex w-full min-w-36 items-center gap-2">
      <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: color }} />
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular ml-auto font-medium text-foreground">{value}</span>
    </div>
  );
}
