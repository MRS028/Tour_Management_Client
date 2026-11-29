import { Plane } from "lucide-react";
import { cn } from "@/lib/utils";

/** TourPro wordmark used in the sidebar and auth screens. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground",
        className,
      )}
    >
      <Plane className="size-4 -rotate-45" />
    </div>
  );
}
