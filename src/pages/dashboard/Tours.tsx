import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { LayoutGrid, List, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { TourCard } from "@/components/dashboard/tours/tour-card";
import { TourList } from "@/components/dashboard/tours/tour-list";
import { TourDetailsSheet } from "@/components/dashboard/tours/tour-details-sheet";
import { TourFormDialog, type TourFormValues } from "@/components/dashboard/tours/tour-form-dialog";
import type { TourActionHandlers } from "@/components/dashboard/tours/tour-actions";
import { destinations } from "@/data/destinations";
import { TOUR_CATEGORIES, TOUR_STATUSES, tours as initialTours, type Tour, type TourStatus } from "@/data/tours";
import { PHOTOS, photo } from "@/data/images";

type StatusFilter = "All" | TourStatus;
type SortKey = "newest" | "price-asc" | "price-desc" | "rating" | "date";

const SORTS: Record<SortKey, { label: string; compare: (a: Tour, b: Tour) => number }> = {
  newest: { label: "Newest first", compare: (a, b) => b.id.localeCompare(a.id) },
  date: { label: "Departure date", compare: (a, b) => a.startDate.localeCompare(b.startDate) },
  "price-asc": { label: "Price: low to high", compare: (a, b) => a.price - b.price },
  "price-desc": { label: "Price: high to low", compare: (a, b) => b.price - a.price },
  rating: { label: "Top rated", compare: (a, b) => b.rating - a.rating },
};

export default function Tours() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tours, setTours] = useState(initialTours);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<"grid" | "list">("grid");

  const [viewing, setViewing] = useState<Tour | null>(null);
  const [editing, setEditing] = useState<Tour | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Tour | null>(null);

  // "New tour" links elsewhere in the app open the form via ?new=1
  const wantsNew = searchParams.get("new") === "1";
  useEffect(() => {
    if (wantsNew) {
      setEditing(undefined);
      setFormOpen(true);
    }
  }, [wantsNew]);

  const nextId = () => `TR-${Math.max(...tours.map((t) => Number(t.id.slice(3)))) + 1}`;

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: tours.length };
    for (const t of tours) map[t.status] = (map[t.status] ?? 0) + 1;
    return map;
  }, [tours]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tours
      .filter((t) => status === "All" || t.status === status)
      .filter((t) => category === "all" || t.category === category)
      .filter((t) => !q || [t.name, t.destination, t.country, t.id].some((v) => v.toLowerCase().includes(q)))
      .sort(SORTS[sort].compare);
  }, [tours, query, status, category, sort]);

  const openForm = (tour?: Tour) => {
    setEditing(tour);
    setViewing(null);
    setFormOpen(true);
  };

  const closeForm = (open: boolean) => {
    setFormOpen(open);
    if (!open && searchParams.has("new")) setSearchParams({}, { replace: true });
  };

  const handleSubmit = (values: TourFormValues) => {
    const startDate = values.startDate.toISOString().slice(0, 10);
    if (editing) {
      setTours((prev) => prev.map((t) => (t.id === editing.id ? { ...t, ...values, startDate } : t)));
      toast.success("Tour updated", { description: values.name });
    } else {
      const dest = destinations.find((d) => d.name === values.destination);
      const newId = nextId();
      setTours((prev) => [
        {
          ...values,
          id: newId,
          startDate,
          country: dest?.country ?? "",
          image: dest?.image ?? photo(PHOTOS.travelFlatlay),
          seatsBooked: 0,
          rating: 0,
          reviews: 0,
          guide: "Unassigned",
        },
        ...prev,
      ]);
      toast.success("Tour created", { description: `${values.name} was added as ${values.status.toLowerCase()}.` });
    }
    closeForm(false);
  };

  const actionsFor = (tour: Tour): TourActionHandlers => ({
    onView: () => setViewing(tour),
    onEdit: () => openForm(tour),
    onDuplicate: () => {
      const copy = { ...tour, id: nextId(), name: `${tour.name} (Copy)`, status: "Draft" as const, seatsBooked: 0 };
      setTours((prev) => [copy, ...prev]);
      toast.success("Tour duplicated", { description: copy.name });
    },
    onArchive: () => {
      setTours((prev) => prev.map((t) => (t.id === tour.id ? { ...t, status: "Archived" } : t)));
      toast("Tour archived", {
        description: tour.name,
        action: { label: "Undo", onClick: () => setTours((prev) => prev.map((t) => (t.id === tour.id ? tour : t))) },
      });
    },
    onDelete: () => setDeleting(tour),
  });

  return (
    <>
      <PageHeader
        title="Tours & Packages"
        description="Create, price and publish the experiences you sell."
        actions={
          <Button onClick={() => openForm()}>
            <Plus /> Add new tour
          </Button>
        }
      />

      <Tabs value={status} onValueChange={(v) => setStatus(v as StatusFilter)} className="mb-4">
        <div className="overflow-x-auto pb-1">
          <TabsList>
            {(["All", ...TOUR_STATUSES] as StatusFilter[]).map((s) => (
              <TabsTrigger key={s} value={s} className="gap-1.5 px-3">
                {s}
                <span className="tabular rounded-full bg-muted-foreground/10 px-1.5 text-[11px] text-muted-foreground">{counts[s] ?? 0}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput value={query} onChange={setQuery} placeholder="Search by name, destination or ID" className="lg:w-80" />
        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-40 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {TOUR_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-44 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SORTS).map(([key, s]) => (
                <SelectItem key={key} value={key}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ToggleGroup type="single" variant="outline" value={view} onValueChange={(v) => v && setView(v as "grid" | "list")} className="bg-card">
            <ToggleGroupItem value="grid" aria-label="Grid view">
              <LayoutGrid />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view">
              <List />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      <p className="mb-3 text-sm text-muted-foreground">
        Showing <span className="font-medium text-foreground">{filtered.length}</span> of {tours.length} tours
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          title="No tours match your filters"
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setStatus("All");
                setCategory("all");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : view === "grid" ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((tour) => (
            <TourCard key={tour.id} tour={tour} actions={actionsFor(tour)} />
          ))}
        </div>
      ) : (
        <TourList tours={filtered} actionsFor={actionsFor} />
      )}

      <TourDetailsSheet tour={viewing} onOpenChange={(open) => !open && setViewing(null)} onEdit={openForm} />
      <TourFormDialog open={formOpen} onOpenChange={closeForm} tour={editing} onSubmit={handleSubmit} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this tour?"
        description={`"${deleting?.name}" and its draft itinerary will be removed. Existing bookings are kept.`}
        onConfirm={() => {
          if (!deleting) return;
          setTours((prev) => prev.filter((t) => t.id !== deleting.id));
          toast.success("Tour deleted", { description: deleting.name });
          setDeleting(null);
        }}
      />
    </>
  );
}
