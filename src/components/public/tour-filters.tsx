import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { SearchInput } from "@/components/dashboard/search-input";
import { DIVISIONS, PUBLIC_CATEGORIES } from "@/data/public-tours";

export const PRICE_RANGES = {
  any: { label: "Any price", min: 0, max: Infinity },
  budget: { label: "Under ৳8,000", min: 0, max: 7999 },
  mid: { label: "৳8,000 – ৳12,000", min: 8000, max: 12000 },
  premium: { label: "Above ৳12,000", min: 12001, max: Infinity },
} as const;

export const DURATIONS = {
  any: { label: "Any length", min: 0, max: Infinity },
  day: { label: "Day trip", min: 1, max: 1 },
  short: { label: "2–3 days", min: 2, max: 3 },
  long: { label: "4+ days", min: 4, max: Infinity },
} as const;

export interface TourFilterState {
  q: string;
  categories: string[];
  division: string;
  price: keyof typeof PRICE_RANGES;
  duration: keyof typeof DURATIONS;
}

interface TourFiltersProps {
  value: TourFilterState;
  onChange: (patch: Partial<TourFilterState>) => void;
  onReset: () => void;
}

/** Filter panel for the public tours page (sidebar on desktop, sheet on mobile). */
export function TourFilters({ value, onChange, onReset }: TourFiltersProps) {
  const toggleCategory = (c: string, on: boolean) =>
    onChange({ categories: on ? [...value.categories, c] : value.categories.filter((x) => x !== c) });

  return (
    <div className="space-y-6">
      <SearchInput value={value.q} onChange={(q) => onChange({ q })} placeholder="Search tours or places" className="sm:w-full" />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Trip style</h3>
        {PUBLIC_CATEGORIES.map((c) => (
          <div key={c} className="flex items-center gap-2.5">
            <Checkbox id={`cat-${c}`} checked={value.categories.includes(c)} onCheckedChange={(on) => toggleCategory(c, !!on)} />
            <Label htmlFor={`cat-${c}`} className="font-normal">
              {c}
            </Label>
          </div>
        ))}
      </div>

      <Separator />

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Division</h3>
        <Select value={value.division} onValueChange={(division) => onChange({ division })}>
          <SelectTrigger className="w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All divisions</SelectItem>
            {DIVISIONS.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Budget per person</h3>
        <Select value={value.price} onValueChange={(price) => onChange({ price: price as TourFilterState["price"] })}>
          <SelectTrigger className="w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PRICE_RANGES).map(([key, r]) => (
              <SelectItem key={key} value={key}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Duration</h3>
        <Select value={value.duration} onValueChange={(duration) => onChange({ duration: duration as TourFilterState["duration"] })}>
          <SelectTrigger className="w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(DURATIONS).map(([key, d]) => (
              <SelectItem key={key} value={key}>
                {d.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button variant="outline" className="w-full" onClick={onReset}>
        Reset filters
      </Button>
    </div>
  );
}
