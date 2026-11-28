import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Five-star rating display with partial fill. */
export function Rating({ value, size = "sm", showValue = true, className }: { value: number; size?: "sm" | "md"; showValue?: boolean; className?: string }) {
  const iconSize = size === "sm" ? "size-3.5" : "size-4.5";
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="flex">
        {Array.from({ length: 5 }).map((_, i) => {
          const fill = Math.max(0, Math.min(1, value - i));
          return (
            <span key={i} className={cn("relative", iconSize)}>
              <Star className={cn("absolute inset-0 text-muted-foreground/30", iconSize)} />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={cn("fill-warning text-warning", iconSize)} />
              </span>
            </span>
          );
        })}
      </div>
      {showValue && <span className="tabular text-sm font-medium">{value.toFixed(1)}</span>}
    </div>
  );
}
