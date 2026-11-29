import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { QueryError } from "@/components/public/query-state";
import { useDeleteTourType, useSaveTourType, useTourTypes } from "@/api/tours";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { TourType } from "@/types/api";

/** CRUD for tour types (GET/POST/PATCH/DELETE /tour/tour-types). */
export function TourTypesPanel() {
  const { data, isLoading, isError, error, refetch } = useTourTypes();
  const save = useSaveTourType();
  const remove = useDeleteTourType();
  const [editing, setEditing] = useState<TourType | "new" | null>(null);
  const [name, setName] = useState("");
  const [deleting, setDeleting] = useState<TourType | null>(null);

  const open = (t: TourType | "new") => {
    setEditing(t);
    setName(t === "new" ? "" : t.name);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) return toast.error("Name must be at least 2 characters");
    try {
      await save.mutateAsync({ id: editing && editing !== "new" ? editing._id : undefined, name: trimmed });
      toast.success(editing === "new" ? "Tour type added" : "Tour type renamed");
      setEditing(null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Tour types power the "Trip style" filter on the website.</p>
        <Button onClick={() => open("new")}>
          <Plus /> Add type
        </Button>
      </div>

      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <Card className="overflow-hidden rounded-2xl py-0 shadow-none">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="pl-4">Name</TableHead>
                <TableHead>Tours</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={4} className="pl-4"><Skeleton className="h-6" /></TableCell>
                    </TableRow>
                  ))
                : data?.map((t) => (
                    <TableRow key={t._id}>
                      <TableCell className="pl-4 font-medium">{t.name}</TableCell>
                      <TableCell className="tabular">{t.tourCount ?? 0}</TableCell>
                      <TableCell className="text-muted-foreground">{t.createdAt ? formatDate(t.createdAt) : "—"}</TableCell>
                      <TableCell className="pr-4">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon-sm" aria-label={`Rename ${t.name}`} onClick={() => open(t)}>
                            <Pencil />
                          </Button>
                          <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Delete ${t.name}`} onClick={() => setDeleting(t)}>
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="rounded-2xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Add tour type" : "Rename tour type"}</DialogTitle>
            <DialogDescription>e.g. Beach & Island, Hill Tracks, Cultural & Heritage</DialogDescription>
          </DialogHeader>
          <form id="tour-type-form" onSubmit={submit} className="space-y-2">
            <Label htmlFor="tt-name">Name</Label>
            <Input id="tt-name" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" form="tour-type-form" disabled={save.isPending}>
              {save.isPending && <Loader2 className="animate-spin" />} Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete "${deleting?.name}"?`}
        description={deleting?.tourCount ? `${deleting.tourCount} tour(s) use this type — the server will refuse until they're moved.` : "This type isn't used by any tour."}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await remove.mutateAsync(deleting._id);
            toast.success("Tour type deleted");
          } catch (err) {
            toast.error("Couldn't delete", { description: errorMessage(err) });
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
