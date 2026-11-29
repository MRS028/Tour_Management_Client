import { cn } from "@/lib/utils";
import type { CoTraveler } from "@/types/api";

const GENDER = { male: "M", female: "F", other: "Other" } as const;

/** Compact list of the people travelling with the lead traveler. */
export function CoTravelerList({ travelers, showContact = false, className }: { travelers?: CoTraveler[]; showContact?: boolean; className?: string }) {
  if (!travelers?.length) return null;
  return (
    <ul className={cn("space-y-1 text-sm", className)}>
      {travelers.map((t, i) => (
        <li key={i} className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-medium">{t.name}</span>
          <span className="tabular text-xs text-muted-foreground">
            {t.age} · {GENDER[t.gender] ?? t.gender}
          </span>
          {showContact && t.phone && (
            <a href={`tel:${t.phone}`} className="text-xs text-muted-foreground hover:text-primary">
              {t.phone}
            </a>
          )}
          {showContact && t.idNumber && <span className="font-mono text-xs text-muted-foreground">ID {t.idNumber}</span>}
        </li>
      ))}
    </ul>
  );
}
