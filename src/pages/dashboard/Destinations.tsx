import { useState } from "react";
import { Link } from "react-router";
import { Compass, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { DestinationFormDialog } from "@/components/dashboard/destinations/destination-form-dialog";
import { QueryError } from "@/components/public/query-state";
import { useDeleteDivision, useDivisions } from "@/api/divisions";
import { errorMessage } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Division } from "@/types/api";

export default function Destinations() {
  const [query, setQuery] = useState("");
  const { data, isLoading, isError, error, refetch } = useDivisions({ limit: 100, sort: "name" });
  const remove = useDeleteDivision();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Division | undefined>();
  const [deleting, setDeleting] = useState<Division | null>(null);

  const items = (data?.data ?? []).filter((d) => !query.trim() || d.name.toLowerCase().includes(query.trim().toLowerCase()));
  const totalTours = (data?.data ?? []).reduce((s, d) => s + (d.tourCount ?? 0), 0);

  const openForm = (d?: Division) => {
    setEditing(d);
    setFormOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Destinations"
        description={data ? `${data.meta.total} divisions · ${totalTours} tours` : "Divisions that group your tours"}
        actions={
          <Button onClick={() => openForm()}>
            <Plus /> Add division
          </Button>
        }
      />

      <div className="mb-6">
        <SearchInput value={query} onChange={setQuery} placeholder="Search divisions" />
      </div>

      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No divisions found" action={<Button onClick={() => openForm()}><Plus /> Add division</Button>} />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((d) => (
            <Card key={d._id} className="group gap-0 overflow-hidden rounded-xl py-0 shadow-none transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                <img src={d.thumbnail} alt={d.name} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute top-3 right-3 flex gap-1.5">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="icon-sm" variant="secondary" className="bg-white/90 text-ink hover:bg-white" onClick={() => openForm(d)} aria-label={`Edit ${d.name}`}>
                        <Pencil />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Edit</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="icon-sm" variant="secondary" className="bg-white/90 text-rose-600 hover:bg-white" onClick={() => setDeleting(d)} aria-label={`Delete ${d.name}`}>
                        <Trash2 />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Delete</TooltipContent>
                  </Tooltip>
                </div>
                <h3 className="absolute bottom-3 left-4 text-xl font-semibold text-white">{d.name}</h3>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">{d.description || "No description yet."}</p>
                <div className="mt-4 flex items-center justify-between border-t pt-3 text-sm">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Compass className="size-4 text-primary" /> {d.tourCount ?? 0} {d.tourCount === 1 ? "tour" : "tours"}
                    {d.minPrice ? <span className="font-normal text-muted-foreground">· from {formatBDT(d.minPrice)}</span> : null}
                  </span>
                  <Button asChild variant="ghost" size="sm">
                    <Link to={`/tours?division=${d._id}`} target="_blank">
                      Site <ExternalLink />
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <DestinationFormDialog open={formOpen} onOpenChange={setFormOpen} division={editing} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description={deleting?.tourCount ? `${deleting.tourCount} tour(s) belong to this division — the server will refuse until they're moved or deleted.` : "This division has no tours and will be removed with its image."}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await remove.mutateAsync(deleting._id);
            toast.success("Division deleted", { description: deleting.name });
          } catch (e) {
            toast.error("Couldn't delete", { description: errorMessage(e) });
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
