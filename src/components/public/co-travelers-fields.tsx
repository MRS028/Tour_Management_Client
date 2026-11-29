import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { CoTraveler } from "@/types/api";

/** One small card per extra traveler: name, age, gender, and optional phone / ID number. */
export function CoTravelersFields({
  value,
  onChange,
  errors,
}: {
  value: CoTraveler[];
  onChange: (next: CoTraveler[]) => void;
  errors: Record<number, string>;
}) {
  const set = (i: number, patch: Partial<CoTraveler>) => onChange(value.map((t, j) => (j === i ? { ...t, ...patch } : t)));

  return (
    <div className="space-y-3">
      {value.map((t, i) => (
        <fieldset key={i} className={cn("rounded-xl border p-3", errors[i] && "border-destructive/60")}>
          <legend className="px-1 text-xs font-medium text-muted-foreground">Traveler {i + 2}</legend>
          <div className="grid grid-cols-6 gap-2">
            <div className="col-span-6 sm:col-span-4">
              <Label htmlFor={`ct-name-${i}`} className="sr-only">Full name</Label>
              <Input id={`ct-name-${i}`} placeholder="Full name" autoComplete="off" value={t.name} onChange={(e) => set(i, { name: e.target.value })} />
            </div>
            <div className="col-span-2 sm:col-span-2">
              <Label htmlFor={`ct-age-${i}`} className="sr-only">Age</Label>
              <Input
                id={`ct-age-${i}`}
                type="number"
                inputMode="numeric"
                min={0}
                max={110}
                placeholder="Age"
                value={Number.isFinite(t.age) ? t.age : ""}
                onChange={(e) => set(i, { age: e.target.value === "" ? NaN : Number(e.target.value) })}
              />
            </div>
            <div className="col-span-4 flex gap-1" role="radiogroup" aria-label="Gender">
              {(["male", "female", "other"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={t.gender === g}
                  onClick={() => set(i, { gender: g })}
                  className={cn(
                    "h-9 flex-1 rounded-md border text-xs capitalize transition-colors",
                    t.gender === g ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="col-span-6 sm:col-span-3">
              <Input placeholder="Phone (optional)" inputMode="tel" value={t.phone ?? ""} onChange={(e) => set(i, { phone: e.target.value })} />
            </div>
            <div className="col-span-6 sm:col-span-3">
              <Input placeholder="NID / passport (optional)" value={t.idNumber ?? ""} onChange={(e) => set(i, { idNumber: e.target.value })} />
            </div>
          </div>
          {errors[i] && <p className="mt-2 text-xs text-destructive">{errors[i]}</p>}
        </fieldset>
      ))}
    </div>
  );
}
