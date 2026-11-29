import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchInput } from "@/components/dashboard/search-input";
import { useDivisions } from "@/api/divisions";
import { useTourTypes } from "@/api/tours";
import { PRICE_RANGES, type PriceRange, type TourFilterState } from "./tour-filters.constants";

interface TourFiltersProps {
  value: TourFilterState;
  onChange: (patch: Partial<TourFilterState>) => void;
  onReset: () => void;
}

/** Filter panel for the public tours page (sidebar on desktop, sheet on mobile). Options come from the API. */
export function TourFilters({ value, onChange, onReset }: TourFiltersProps) {
  const { data: tourTypes, isLoading: typesLoading } = useTourTypes();
  const { data: divisions } = useDivisions();

  return (
    <div className="space-y-6">
      <SearchInput value={value.q} onChange={(q) => onChange({ q })} placeholder="Search tours or places" className="sm:w-full" />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Trip style</h3>
        {typesLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-5 w-32" />
            ))}
          </div>
        ) : (
          <RadioGroup value={value.tourType} onValueChange={(tourType) => onChange({ tourType })} className="gap-2.5">
            <div className="flex items-center gap-2.5">
              <RadioGroupItem id="type-all" value="all" />
              <Label htmlFor="type-all" className="font-normal">
                All styles
              </Label>
            </div>
            {tourTypes?.map((t) => (
              <div key={t._id} className="flex items-center gap-2.5">
                <RadioGroupItem id={`type-${t._id}`} value={t._id} />
                <Label htmlFor={`type-${t._id}`} className="flex-1 font-normal">
                  {t.name}
                </Label>
                <span className="text-xs text-muted-foreground tabular">{t.tourCount ?? 0}</span>
              </div>
            ))}
          </RadioGroup>
        )}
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
            {divisions?.data.map((d) => (
              <SelectItem key={d._id} value={d._id}>
                {d.name} ({d.tourCount ?? 0})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Budget per person</h3>
        <Select value={value.price} onValueChange={(price) => onChange({ price: price as PriceRange })}>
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

      <Button variant="outline" className="w-full" onClick={onReset}>
        Reset filters
      </Button>
    </div>
  );
}
