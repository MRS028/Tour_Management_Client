import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useSetTourGuides } from "@/api/tours";
import { useUsers } from "@/api/users";
import { errorMessage } from "@/lib/api";
import { initials } from "@/lib/format";
import type { Tour } from "@/types/api";

/** Pick which guides (users with the GUIDE role) lead a tour. */
export function AssignGuidesDialog({ tour, onOpenChange }: { tour: Tour | null; onOpenChange: (open: boolean) => void }) {
  const { data, isLoading } = useUsers({ role: "GUIDE", limit: 100, sort: "name" });
  const save = useSetTourGuides();
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (tour) setSelected((tour.guides ?? []).map((g) => g._id));
  }, [tour]);

  const guides = (data?.data ?? []).filter((g) => g.isActive !== "BLOCKED");
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = async () => {
    if (!tour) return;
    try {
      await save.mutateAsync({ id: tour._id, guides: selected });
      toast.success("Guides updated", { description: selected.length ? "Newly assigned guides were notified." : "No guides on this tour now." });
      onOpenChange(false);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <Dialog open={!!tour} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign guides</DialogTitle>
          <DialogDescription>{tour?.title}</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : guides.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            No guides yet.{" "}
            <Link to="/admin/customers" className="font-medium text-primary hover:underline">Give someone the Guide role</Link> first.
          </p>
        ) : (
          <ul className="max-h-80 space-y-1 overflow-y-auto">
            {guides.map((g) => (
              <li key={g._id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 hover:bg-muted">
                  <Checkbox checked={selected.includes(g._id)} onCheckedChange={() => toggle(g._id)} />
                  <Avatar className="size-8">
                    <AvatarImage src={g.picture} alt="" />
                    <AvatarFallback className="text-xs">{initials(g.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{g.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{g.phone ?? g.email}</div>
                  </div>
                </label>
              </li>
            ))}
          </ul>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={save.isPending || (!guides.length && !selected.length)}>
            {save.isPending && <Loader2 className="animate-spin" />} Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
