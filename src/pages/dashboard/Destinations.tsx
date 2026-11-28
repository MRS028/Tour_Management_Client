import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { DestinationCard } from "@/components/dashboard/destinations/destination-card";
import { DestinationFormDialog, type DestinationFormValues } from "@/components/dashboard/destinations/destination-form-dialog";
import { destinations as initialDestinations, type Destination } from "@/data/destinations";
import { PHOTOS, photo } from "@/data/images";

const REGION_TABS = ["All", "Europe", "Asia", "Middle East", "Indian Ocean"] as const;

export default function Destinations() {
  const [items, setItems] = useState(initialDestinations);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<string>("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Destination | undefined>();
  const [deleting, setDeleting] = useState<Destination | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((d) => region === "All" || d.region === region)
      .filter((d) => !q || `${d.name} ${d.country}`.toLowerCase().includes(q));
  }, [items, query, region]);

  const totalTours = items.reduce((s, d) => s + d.tours, 0);

  const openForm = (d?: Destination) => {
    setEditing(d);
    setFormOpen(true);
  };

  const handleSubmit = (values: DestinationFormValues) => {
    const image = values.image || photo(PHOTOS.travelFlatlay, 1000);
    if (editing) {
      setItems((prev) => prev.map((d) => (d.id === editing.id ? { ...d, ...values, image } : d)));
      toast.success("Destination updated", { description: values.name });
    } else {
      setItems((prev) => [
        { ...values, image, id: `dst-${Date.now()}`, tours: 0, rating: 0 },
        ...prev,
      ]);
      toast.success("Destination added", { description: `${values.name}, ${values.country}` });
    }
    setFormOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Destinations"
        description={`${items.length} destinations · ${totalTours} tours across ${new Set(items.map((d) => d.country)).size} countries`}
        actions={
          <Button onClick={() => openForm()}>
            <Plus /> Add destination
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs value={region} onValueChange={setRegion}>
          <div className="overflow-x-auto pb-1">
            <TabsList>
              {REGION_TABS.map((r) => (
                <TabsTrigger key={r} value={r} className="px-3">
                  {r}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
        <SearchInput value={query} onChange={setQuery} placeholder="Search destinations" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No destinations found" />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((d) => (
            <DestinationCard key={d.id} destination={d} onEdit={() => openForm(d)} onDelete={() => setDeleting(d)} />
          ))}
        </div>
      )}

      <DestinationFormDialog open={formOpen} onOpenChange={setFormOpen} destination={editing} onSubmit={handleSubmit} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description={`This removes the destination and unlinks its ${deleting?.tours ?? 0} tours. This can't be undone.`}
        onConfirm={() => {
          if (!deleting) return;
          setItems((prev) => prev.filter((d) => d.id !== deleting.id));
          toast.success("Destination deleted", { description: deleting.name });
          setDeleting(null);
        }}
      />
    </>
  );
}
