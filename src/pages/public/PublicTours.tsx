import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Container } from "@/components/public/section-heading";
import { PageHero } from "@/components/public/page-hero";
import { PublicTourCard } from "@/components/public/public-tour-card";
import { TourFilters } from "@/components/public/tour-filters";
import { DURATIONS, PRICE_RANGES, type TourFilterState } from "@/components/public/tour-filters.constants";
import { EmptyState } from "@/components/dashboard/empty-state";
import { publicTours, type PublicTour } from "@/data/public-tours";
import { photo, PHOTOS } from "@/data/images";

const SORTS: Record<string, { label: string; compare: (a: PublicTour, b: PublicTour) => number }> = {
  popular: { label: "Most popular", compare: (a, b) => b.reviews - a.reviews },
  rating: { label: "Top rated", compare: (a, b) => b.rating - a.rating },
  "price-asc": { label: "Price: low to high", compare: (a, b) => a.price - b.price },
  "price-desc": { label: "Price: high to low", compare: (a, b) => b.price - a.price },
  date: { label: "Next departure", compare: (a, b) => a.startDate.localeCompare(b.startDate) },
};

/** Filters live in the URL so searches from the home page and shared links work. */
function useTourFilters() {
  const [params, setParams] = useSearchParams();
  const state: TourFilterState = {
    q: params.get("q") ?? "",
    categories: params.getAll("category"),
    division: params.get("division") ?? "all",
    price: (params.get("price") as TourFilterState["price"]) ?? "any",
    duration: (params.get("duration") as TourFilterState["duration"]) ?? "any",
  };
  if (!(state.price in PRICE_RANGES)) state.price = "any";
  if (!(state.duration in DURATIONS)) state.duration = "any";

  const update = (patch: Partial<TourFilterState>) => {
    const next = { ...state, ...patch };
    const p = new URLSearchParams();
    if (next.q) p.set("q", next.q);
    next.categories.forEach((c) => p.append("category", c));
    if (next.division !== "all") p.set("division", next.division);
    if (next.price !== "any") p.set("price", next.price);
    if (next.duration !== "any") p.set("duration", next.duration);
    setParams(p, { replace: true });
  };

  return { state, update, reset: () => setParams({}, { replace: true }) };
}

export default function PublicTours() {
  const { state, update, reset } = useTourFilters();
  const [sort, setSort] = useState("popular");

  const results = useMemo(() => {
    const q = state.q.trim().toLowerCase();
    const price = PRICE_RANGES[state.price];
    const duration = DURATIONS[state.duration];
    return publicTours
      .filter((t) => !q || `${t.title} ${t.location} ${t.description}`.toLowerCase().includes(q))
      .filter((t) => state.categories.length === 0 || state.categories.includes(t.category))
      .filter((t) => state.division === "all" || t.division === state.division)
      .filter((t) => t.price >= price.min && t.price <= price.max)
      .filter((t) => t.days >= duration.min && t.days <= duration.max)
      .sort(SORTS[sort].compare);
  }, [state.q, state.categories, state.division, state.price, state.duration, sort]);

  const chips = [
    ...state.categories.map((c) => ({ label: c, clear: () => update({ categories: state.categories.filter((x) => x !== c) }) })),
    ...(state.division !== "all" ? [{ label: `${state.division} division`, clear: () => update({ division: "all" }) }] : []),
    ...(state.price !== "any" ? [{ label: PRICE_RANGES[state.price].label, clear: () => update({ price: "any" }) }] : []),
    ...(state.duration !== "any" ? [{ label: DURATIONS[state.duration].label, clear: () => update({ duration: "any" }) }] : []),
    ...(state.q ? [{ label: `“${state.q}”`, clear: () => update({ q: "" }) }] : []),
  ];

  const filters = <TourFilters value={state} onChange={update} onReset={reset} />;

  return (
    <>
      <PageHero
        eyebrow="Tours & packages"
        title="Find your next Bangladesh adventure"
        description="Beaches, hills, forests and heritage — every tour includes transport, stays and a local guide."
        image={photo(PHOTOS.cloudHills, 1800)}
      />

      <Container className="grid gap-8 py-10 lg:grid-cols-[260px_1fr] lg:py-14">
        <aside className="hidden lg:block">
          <div className="sticky top-24">{filters}</div>
        </aside>

        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{results.length}</span> {results.length === 1 ? "tour" : "tours"} found
            </p>
            <div className="ml-auto flex items-center gap-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="bg-card lg:hidden">
                    <SlidersHorizontal /> Filters
                    {chips.length > 0 && <Badge className="ml-1 rounded-full px-1.5">{chips.length}</Badge>}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 pb-6">{filters}</div>
                </SheetContent>
              </Sheet>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-48 bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {Object.entries(SORTS).map(([key, s]) => (
                    <SelectItem key={key} value={key}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-2">
              {chips.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={c.clear}
                  className="inline-flex items-center gap-1 rounded-full border bg-card px-3 py-1 text-sm transition-colors hover:border-primary/40"
                >
                  {c.label} <X className="size-3.5 text-muted-foreground" />
                </button>
              ))}
              <button type="button" onClick={reset} className="px-2 text-sm font-medium text-primary hover:underline">
                Clear all
              </button>
            </div>
          )}

          {results.length === 0 ? (
            <EmptyState
              title="No tours match your filters"
              description="Try a different division or widen your budget."
              action={
                <Button variant="outline" onClick={reset}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((t) => (
                <PublicTourCard key={t.slug} tour={t} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </>
  );
}
