import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Container } from "@/components/public/section-heading";
import { PageHero } from "@/components/public/page-hero";
import { PublicTourCard, PublicTourCardSkeleton } from "@/components/public/public-tour-card";
import { QueryError } from "@/components/public/query-state";
import { TourFilters } from "@/components/public/tour-filters";
import { PRICE_RANGES, SORTS, type PriceRange, type SortKey, type TourFilterState } from "@/components/public/tour-filters.constants";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Pager } from "@/components/pager";
import { useTours, useTourTypes } from "@/api/tours";
import { useDivisions } from "@/api/divisions";
import { useDebounced } from "@/hooks/useDebounced";
import { photo, PHOTOS } from "@/data/images";
import { usePageMeta } from "@/hooks/usePageMeta";

const PAGE_SIZE = 9;

/** Filters live in the URL so searches from the home page and shared links work. */
function useTourFilters() {
  const [params, setParams] = useSearchParams();
  const price = (params.get("price") ?? "any") as PriceRange;
  const sort = (params.get("sort") ?? "startDate") as SortKey;
  const state: TourFilterState & { sort: SortKey; page: number } = {
    q: params.get("q") ?? "",
    tourType: params.get("tourType") ?? "all",
    division: params.get("division") ?? "all",
    price: price in PRICE_RANGES ? price : "any",
    sort: sort in SORTS ? sort : "startDate",
    page: Math.max(1, Number(params.get("page")) || 1),
  };

  const update = (patch: Partial<typeof state>) => {
    const next = { ...state, page: 1, ...patch }; // any filter change → back to page 1
    const p = new URLSearchParams();
    if (next.q) p.set("q", next.q);
    if (next.tourType !== "all") p.set("tourType", next.tourType);
    if (next.division !== "all") p.set("division", next.division);
    if (next.price !== "any") p.set("price", next.price);
    if (next.sort !== "startDate") p.set("sort", next.sort);
    if (next.page > 1) p.set("page", String(next.page));
    setParams(p, { replace: true });
  };

  return { state, update, reset: () => setParams({}, { replace: true }) };
}

export default function PublicTours() {
  usePageMeta({ title: "All tours", description: "Browse guided tours across Bangladesh by destination, style and budget — beaches, hills, tea gardens, mangroves and heritage trips." });
  const { state, update, reset } = useTourFilters();
  const { data: tourTypes } = useTourTypes();
  const { data: divisions } = useDivisions();

  // type into the box freely; the API is only called once typing pauses
  const [q, setQ] = useState(state.q);
  const debouncedQ = useDebounced(q);
  useEffect(() => {
    if (debouncedQ !== state.q) update({ q: debouncedQ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  const range = PRICE_RANGES[state.price] as { minPrice?: number; maxPrice?: number };
  const tours = useTours({
    searchTerm: state.q,
    tourType: state.tourType,
    division: state.division,
    minPrice: range.minPrice,
    maxPrice: range.maxPrice,
    sort: state.sort,
    page: state.page,
    limit: PAGE_SIZE,
  });

  const chips = [
    ...(state.tourType !== "all" ? [{ label: tourTypes?.find((t) => t._id === state.tourType)?.name ?? "Trip style", clear: () => update({ tourType: "all" }) }] : []),
    ...(state.division !== "all"
      ? [{ label: `${divisions?.data.find((d) => d._id === state.division)?.name ?? ""} division`, clear: () => update({ division: "all" }) }]
      : []),
    ...(state.price !== "any" ? [{ label: PRICE_RANGES[state.price].label, clear: () => update({ price: "any" }) }] : []),
    ...(state.q ? [{ label: `“${state.q}”`, clear: () => (setQ(""), update({ q: "" })) }] : []),
  ];

  const resetAll = () => {
    setQ("");
    reset();
  };

  const filters = <TourFilters value={{ ...state, q }} onChange={(patch) => ("q" in patch ? setQ(patch.q ?? "") : update(patch))} onReset={resetAll} />;
  const total = tours.data?.meta.total ?? 0;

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
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {tours.isLoading ? "Loading tours…" : (
                <>
                  <span className="font-semibold text-foreground">{total}</span> {total === 1 ? "tour" : "tours"} found
                </>
              )}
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
              <Select value={state.sort} onValueChange={(sort) => update({ sort: sort as SortKey })}>
                <SelectTrigger className="w-48 bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {Object.entries(SORTS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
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
              <button type="button" onClick={resetAll} className="px-2 text-sm font-medium text-primary hover:underline">
                Clear all
              </button>
            </div>
          )}

          {tours.isError ? (
            <QueryError error={tours.error} onRetry={() => tours.refetch()} />
          ) : tours.isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <PublicTourCardSkeleton key={i} />
              ))}
            </div>
          ) : total === 0 ? (
            <EmptyState
              title="No tours match your filters"
              description="Try a different division or widen your budget."
              action={
                <Button variant="outline" onClick={resetAll}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <>
              <div className={`grid gap-6 sm:grid-cols-2 xl:grid-cols-3 ${tours.isFetching ? "opacity-60 transition-opacity" : ""}`}>
                {tours.data?.data.map((t) => (
                  <PublicTourCard key={t._id} tour={t} />
                ))}
              </div>
              <Pager
                className="mt-8"
                meta={tours.data?.meta}
                onPage={(page) => {
                  update({ page });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </>
          )}
        </div>
      </Container>
    </>
  );
}
