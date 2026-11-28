import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  /** percentage change vs previous period, e.g. 12.4 or -3.1 */
  change?: number;
  comparison?: string;
  trend?: number[];
  /** set for metrics where going down is good (e.g. cancellations) */
  lowerIsBetter?: boolean;
  className?: string;
}

/** Compact KPI card: icon, big metric, growth chip and a tiny sparkline. */
export function StatCard({ label, value, icon: Icon, change, comparison = "vs last month", trend, lowerIsBetter, className }: StatCardProps) {
  const up = (change ?? 0) >= 0;
  const positive = lowerIsBetter ? !up : up;

  return (
    <Card className={cn("gap-0 rounded-2xl py-5 shadow-none transition-colors hover:border-primary/30", className)}>
      <CardContent className="px-5">
        <div className="flex items-start justify-between">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-4.5" />
          </span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="tabular truncate text-2xl font-semibold tracking-tight lg:text-[1.65rem]">{value}</div>
            {change !== undefined && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium",
                    positive ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive",
                  )}
                >
                  {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                  {Math.abs(change).toFixed(1)}%
                </span>
                <span className="text-muted-foreground">{comparison}</span>
              </div>
            )}
          </div>
          {trend && <Sparkline data={trend} positive={positive} />}
        </div>
      </CardContent>
    </Card>
  );
}

/** Dependency-free SVG sparkline (keeps KPI cards light). */
export function Sparkline({ data, positive = true }: { data: number[]; positive?: boolean }) {
  const w = 72;
  const h = 32;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => [(i / (data.length - 1)) * w, h - 2 - ((v - min) / range) * (h - 4)]);
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const color = positive ? "var(--success)" : "var(--destructive)";
  const id = `spark-${data.join("-")}`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
