import { cn } from "@/lib/utils";

/**
 * TourPro mark: the flag's red sun rising over a river line, on bottle green.
 * Used in the navbar, footer, sidebar and auth screens.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary", className)} aria-hidden>
      <svg viewBox="0 0 32 32" className="size-full">
        <circle cx="14" cy="15" r="7.5" fill="var(--sun)" />
        <path d="M0 22.5c4.5 0 6.5-2.2 10.7-2.2S16.8 22.5 21.3 22.5 27.5 20.3 32 20.3V32H0z" fill="#004d39" />
        <path d="M0 22.5c4.5 0 6.5-2.2 10.7-2.2S16.8 22.5 21.3 22.5 27.5 20.3 32 20.3" fill="none" stroke="#ffffff" strokeOpacity=".55" strokeWidth="1.2" />
      </svg>
    </span>
  );
}
