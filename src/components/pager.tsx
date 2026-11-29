import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Meta } from "@/types/api";
import { cn } from "@/lib/utils";

/** Page numbers with ellipsis: 1 … 4 5 6 … 12 */
function pages(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...set].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? (["…", p] as const) : [p]));
}

/** Server-side pagination controls driven by the API's `meta`. */
export function Pager({ meta, onPage, className }: { meta?: Meta; onPage: (page: number) => void; className?: string }) {
  if (!meta || meta.totalPage <= 1) return null;
  const { page, totalPage, total, limit } = meta;
  const from = (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);

  return (
    <div className={cn("flex flex-col items-center justify-between gap-3 sm:flex-row", className)}>
      <p className="text-sm text-muted-foreground">
        Showing <span className="tabular font-medium text-foreground">{from}–{to}</span> of <span className="tabular font-medium text-foreground">{total}</span>
      </p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <Button variant="outline" size="icon-sm" className="bg-card" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
          <ChevronLeft />
        </Button>
        {pages(page, totalPage).map((p, i) =>
          p === "…" ? (
            <span key={`gap-${i}`} className="px-1.5 text-sm text-muted-foreground">
              …
            </span>
          ) : (
            <Button
              key={p}
              variant={p === page ? "default" : "outline"}
              size="icon-sm"
              className={cn("tabular", p !== page && "bg-card")}
              onClick={() => onPage(p)}
              aria-current={p === page ? "page" : undefined}
            >
              {p}
            </Button>
          ),
        )}
        <Button variant="outline" size="icon-sm" className="bg-card" disabled={page >= totalPage} onClick={() => onPage(page + 1)} aria-label="Next page">
          <ChevronRight />
        </Button>
      </nav>
    </div>
  );
}
