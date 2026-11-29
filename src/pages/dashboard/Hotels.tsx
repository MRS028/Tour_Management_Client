import { useEffect, useState } from "react";
import { BedDouble, Building2, CalendarClock, MapPin, MoreHorizontal, Pause, Pencil, Phone, Play, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { QueryError } from "@/components/public/query-state";
import { HotelDialog } from "@/components/dashboard/operations/hotel-dialog";
import { useDeleteHotel, useHotels, useSaveHotel } from "@/api/operations";
import { useDivisions } from "@/api/divisions";
import { errorMessage } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Hotel } from "@/types/api";

export default function Hotels() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Hotel | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Hotel | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setSearch(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  const { data: divisions } = useDivisions();
  const hotels = useHotels({ searchTerm: search || undefined, division: division === "all" ? undefined : division, status: status === "all" ? undefined : status });
  const save = useSaveHotel();
  const remove = useDeleteHotel();
  const stats = hotels.data?.stats;

  const open = (h?: Hotel) => {
    setEditing(h);
    setFormOpen(true);
  };
  const toggleStatus = async (h: Hotel) => {
    const next = h.status === "active" ? "paused" : "active";
    try {
      await save.mutateAsync({ id: h._id, status: next });
      toast.success(next === "paused" ? `${h.name} paused — hidden from tour pages` : `${h.name} is active again`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        title="Hotels & stays"
        description="Partner hotels, the rooms they hold for us and the tours that use them."
        actions={<Button onClick={() => open()}><Plus /> Add hotel</Button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Partner hotels" value={stats ? String(stats.total) : "—"} icon={Building2} />
        <StatCard label="Active" value={stats ? String(stats.active) : "—"} icon={Play} />
        <StatCard label="Rooms held for us" value={stats ? String(stats.rooms) : "—"} icon={BedDouble} />
        <StatCard label="Contracts ending in 60 days" value={stats ? String(stats.expiringSoon) : "—"} icon={CalendarClock} />
      </div>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <SearchInput value={query} onChange={setQuery} placeholder="Search name, area or contact" />
        <Select value={division} onValueChange={setDivision}>
          <SelectTrigger className="w-full bg-card sm:w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All divisions</SelectItem>
            {divisions?.data.map((d) => <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full bg-card sm:w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {hotels.isError ? (
        <QueryError error={hotels.error} onRetry={() => hotels.refetch()} />
      ) : hotels.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-xl" />)}</div>
      ) : !hotels.data?.items.length ? (
        <EmptyState icon={Building2} title="No hotels" description={search || division !== "all" || status !== "all" ? "Nothing matches these filters." : "Add the hotels your tours stay at."} action={<Button onClick={() => open()}><Plus /> Add hotel</Button>} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {hotels.data.items.map((h) => {
            const ends = h.contractEndsAt ? new Date(h.contractEndsAt).getTime() - Date.now() : null;
            const ending = ends !== null && ends < 60 * 864e5;
            return (
              <Card key={h._id} className={cn("gap-0 rounded-xl p-5 shadow-none", h.status === "paused" && "opacity-70")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-0.5" aria-label={`${h.stars} stars`}>
                      {Array.from({ length: h.stars }).map((_, i) => <Star key={i} className="size-3.5 fill-warning text-warning" />)}
                    </div>
                    <h3 className="mt-1.5 truncate font-display text-xl leading-tight">{h.name}</h3>
                    <p className="mt-1 flex items-center gap-1 truncate text-sm text-muted-foreground"><MapPin className="size-3.5 shrink-0" /> {h.location}, {h.division?.name}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${h.name}`}><MoreHorizontal /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={() => open(h)}><Pencil /> Edit</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toggleStatus(h)}>{h.status === "active" ? <><Pause /> Pause</> : <><Play /> Make active</>}</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => setDeleting(h)}><Trash2 /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-y py-3 text-sm">
                  <div><dt className="text-xs text-muted-foreground">Rate per night</dt><dd className="tabular font-medium">{formatBDT(h.ratePerNight)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Rooms held</dt><dd className="tabular font-medium">{h.roomsContracted}</dd></div>
                </dl>

                <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{h.tours.length ? `Used by ${h.tours.map((t) => t.title).join(", ")}` : "Not linked to a tour yet"}</p>
                {!!h.amenities.length && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {h.amenities.slice(0, 4).map((a) => <span key={a} className="rounded-full bg-muted px-2 py-0.5 text-xs">{a}</span>)}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className={cn(ending ? "font-medium text-warning" : "text-muted-foreground")}>
                    {h.contractEndsAt ? `Contract ${ends! < 0 ? "ended" : "ends"} ${formatDate(h.contractEndsAt)}` : "No contract date"}
                  </span>
                  <div className="flex items-center gap-2">
                    {h.status === "paused" && <Badge variant="outline" className="rounded-full">Paused</Badge>}
                    {h.contactPhone && <a href={`tel:${h.contactPhone}`} className="flex items-center gap-1 text-muted-foreground hover:text-primary"><Phone className="size-3" /> {h.contactName ?? "Call"}</a>}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <HotelDialog open={formOpen} hotel={editing} onOpenChange={setFormOpen} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description="It will be removed from your partners and no longer shown on tour pages. Pausing it keeps the record."
        confirmLabel="Delete hotel"
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await remove.mutateAsync(deleting._id);
            toast.success("Hotel deleted");
          } catch (e) {
            toast.error(errorMessage(e));
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
