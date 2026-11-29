import { useState } from "react";
import { useNavigate } from "react-router";
import { MapPin, Search, Shapes } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDivisions } from "@/api/divisions";
import { useTourTypes } from "@/api/tours";
import { cn } from "@/lib/utils";

/** Search panel in the home hero — options come from the API, choices go to /tours as filters. */
export function HeroSearch({ className }: { className?: string }) {
  const navigate = useNavigate();
  const [division, setDivision] = useState("all");
  const [tourType, setTourType] = useState("all");
  const { data: divisions } = useDivisions();
  const { data: tourTypes } = useTourTypes();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (division !== "all") params.set("division", division);
    if (tourType !== "all") params.set("tourType", tourType);
    navigate(`/tours${params.size ? `?${params}` : ""}`);
  };

  return (
    <form
      onSubmit={submit}
      className={cn(
        "grid w-full gap-1 rounded-2xl bg-card p-1.5 text-card-foreground shadow-[0_20px_50px_-20px_rgb(0_0_0/0.45)] sm:grid-cols-[1fr_1fr_auto]",
        className,
      )}
    >
      <label className="flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-muted">
        <MapPin className="size-5 shrink-0 text-primary" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted-foreground">Where to</span>
          <Select value={division} onValueChange={setDivision}>
            <SelectTrigger className="h-6 w-full border-0 bg-transparent p-0 text-[0.95rem] font-medium shadow-none focus-visible:ring-0 dark:bg-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Anywhere in Bangladesh</SelectItem>
              {divisions?.data.map((d) => (
                <SelectItem key={d._id} value={d._id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </span>
      </label>
      <label className="flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-muted sm:border-l">
        <Shapes className="size-5 shrink-0 text-primary" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted-foreground">Kind of trip</span>
          <Select value={tourType} onValueChange={setTourType}>
            <SelectTrigger className="h-6 w-full border-0 bg-transparent p-0 text-[0.95rem] font-medium shadow-none focus-visible:ring-0 dark:bg-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any kind</SelectItem>
              {tourTypes?.map((t) => (
                <SelectItem key={t._id} value={t._id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </span>
      </label>
      <Button type="submit" size="lg" className="h-auto min-h-12 rounded-xl px-6">
        <Search /> Find tours
      </Button>
    </form>
  );
}
