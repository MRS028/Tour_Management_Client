import { useState } from "react";
import { useNavigate } from "react-router";
import { MapPin, Search, Shapes } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDivisions } from "@/api/divisions";
import { useTourTypes } from "@/api/tours";

/** Search panel in the home hero — options come from the API, choices go to /tours as filters. */
export function HeroSearch() {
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
      className="grid w-full max-w-3xl gap-2 rounded-2xl border border-white/20 bg-white/95 p-2 text-slate-900 shadow-2xl shadow-black/20 backdrop-blur sm:grid-cols-[1fr_1fr_auto] dark:bg-slate-900/95 dark:text-slate-100"
    >
      <label className="flex items-center gap-3 rounded-xl px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
        <MapPin className="size-5 shrink-0 text-primary" />
        <span className="flex-1">
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">Where to?</span>
          <Select value={division} onValueChange={setDivision}>
            <SelectTrigger className="h-7 w-full border-0 bg-transparent p-0 text-sm font-medium shadow-none focus-visible:ring-0 dark:bg-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Anywhere in Bangladesh</SelectItem>
              {divisions?.data.map((d) => (
                <SelectItem key={d._id} value={d._id}>
                  {d.name} division
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </span>
      </label>
      <label className="flex items-center gap-3 rounded-xl px-3 py-1.5 hover:bg-slate-100 sm:border-l sm:border-slate-200 dark:hover:bg-slate-800 sm:dark:border-slate-700">
        <Shapes className="size-5 shrink-0 text-primary" />
        <span className="flex-1">
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">Trip style</span>
          <Select value={tourType} onValueChange={setTourType}>
            <SelectTrigger className="h-7 w-full border-0 bg-transparent p-0 text-sm font-medium shadow-none focus-visible:ring-0 dark:bg-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any style</SelectItem>
              {tourTypes?.map((t) => (
                <SelectItem key={t._id} value={t._id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </span>
      </label>
      <Button type="submit" size="lg" className="h-auto rounded-xl px-6 py-3">
        <Search /> Search tours
      </Button>
    </form>
  );
}
