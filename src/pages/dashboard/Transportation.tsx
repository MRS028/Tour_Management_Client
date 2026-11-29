import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AlertTriangle, Bus, CheckCircle2, MoreHorizontal, Pencil, Phone, Plus, Route, Trash2, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { QueryError } from "@/components/public/query-state";
import { VehicleDialog } from "@/components/dashboard/operations/vehicle-dialog";
import { useDeleteVehicle, useDepartures, useSaveVehicle, useVehicles } from "@/api/operations";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { VEHICLE_TYPES, type Vehicle, type VehicleStatus } from "@/types/api";

const STATUS: Record<VehicleStatus, { label: string; tone: string }> = {
  available: { label: "Available", tone: "bg-success/10 text-success" },
  on_trip: { label: "On a trip", tone: "bg-info/10 text-info" },
  maintenance: { label: "Maintenance", tone: "bg-warning/15 text-warning" },
};

export default function Transportation() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [editing, setEditing] = useState<Vehicle | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Vehicle | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setSearch(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  const fleet = useVehicles({ searchTerm: search || undefined, status: status === "all" ? undefined : status, type: type === "all" ? undefined : type });
  const departures = useDepartures(30);
  const save = useSaveVehicle();
  const remove = useDeleteVehicle();
  const stats = fleet.data?.stats;
  const uncovered = departures.data?.filter((d) => !d.covered).length ?? 0;

  const open = (v?: Vehicle) => {
    setEditing(v);
    setFormOpen(true);
  };
  const setVehicleStatus = async (v: Vehicle, s: VehicleStatus) => {
    try {
      await save.mutateAsync({ id: v._id, status: s });
      toast.success(`${v.name}: ${STATUS[s].label.toLowerCase()}`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        title="Transportation"
        description="Coaches, jeeps, launches and boats, and whether each departure has enough seats."
        actions={<Button onClick={() => open()}><Plus /> Add vehicle</Button>}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Vehicles" value={stats ? String(stats.total) : "—"} icon={Bus} />
        <StatCard label="Seats in the fleet" value={stats ? String(stats.seats) : "—"} icon={Route} />
        <StatCard label="In maintenance" value={stats ? String(stats.byStatus.maintenance) : "—"} icon={Wrench} />
        <StatCard label="Departures short of seats" value={departures.data ? String(uncovered) : "—"} icon={AlertTriangle} />
      </div>

      <Tabs defaultValue="fleet">
        <TabsList>
          <TabsTrigger value="fleet" className="px-3">Fleet</TabsTrigger>
          <TabsTrigger value="departures" className="gap-1.5 px-3">
            Next 30 days
            {uncovered > 0 && <span className="rounded-full bg-warning/15 px-1.5 text-[11px] text-warning">{uncovered}</span>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="fleet" className="mt-4">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row">
            <SearchInput value={query} onChange={setQuery} placeholder="Search name, plate, driver or base" />
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-full bg-card sm:w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {VEHICLE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full bg-card sm:w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any status</SelectItem>
                {(Object.keys(STATUS) as VehicleStatus[]).map((s) => <SelectItem key={s} value={s}>{STATUS[s].label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {fleet.isError ? (
            <QueryError error={fleet.error} onRetry={() => fleet.refetch()} />
          ) : fleet.isLoading ? (
            <Skeleton className="h-80 rounded-xl" />
          ) : !fleet.data?.items.length ? (
            <EmptyState icon={Bus} title="No vehicles" description={search || status !== "all" || type !== "all" ? "Nothing matches these filters." : "Add the coaches, jeeps and boats you use."} action={<Button onClick={() => open()}><Plus /> Add vehicle</Button>} />
          ) : (
            <Card className="gap-0 overflow-hidden rounded-xl p-0 shadow-none">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Seats</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Runs</TableHead>
                    <TableHead>Next service</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fleet.data.items.map((v) => {
                    const serviceSoon = v.nextServiceAt && new Date(v.nextServiceAt).getTime() - Date.now() < 10 * 864e5;
                    return (
                      <TableRow key={v._id}>
                        <TableCell>
                          <div className="font-medium">{v.name}</div>
                          <div className="text-xs text-muted-foreground">{v.plate} · {v.base}</div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">{v.type}</TableCell>
                        <TableCell className="tabular text-right">{v.capacity}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          {v.driverName ?? "—"}
                          {v.driverPhone && <a href={`tel:${v.driverPhone}`} className="block text-xs text-muted-foreground hover:text-primary">{v.driverPhone}</a>}
                        </TableCell>
                        <TableCell className="max-w-56">
                          <span className="line-clamp-2 text-sm text-muted-foreground">{v.tours.length ? v.tours.map((t) => t.title).join(", ") : "Not linked"}</span>
                        </TableCell>
                        <TableCell className={cn("whitespace-nowrap", serviceSoon ? "font-medium text-warning" : "text-muted-foreground")}>
                          {v.nextServiceAt ? formatDate(v.nextServiceAt) : "—"}
                        </TableCell>
                        <TableCell><Badge className={cn("rounded-full border-0", STATUS[v.status].tone)}>{STATUS[v.status].label}</Badge></TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${v.name}`}><MoreHorizontal /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem onClick={() => open(v)}><Pencil /> Edit</DropdownMenuItem>
                              {(Object.keys(STATUS) as VehicleStatus[]).filter((s) => s !== v.status).map((s) => (
                                <DropdownMenuItem key={s} onClick={() => setVehicleStatus(v, s)}>Mark {STATUS[s].label.toLowerCase()}</DropdownMenuItem>
                              ))}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive" onClick={() => setDeleting(v)}><Trash2 /> Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="departures" className="mt-4">
          {departures.isLoading ? (
            <Skeleton className="h-60 rounded-xl" />
          ) : !departures.data?.length ? (
            <EmptyState icon={Route} title="No departures in the next 30 days" />
          ) : (
            <div className="space-y-3">
              {departures.data.map((d) => (
                <Card key={d._id} className="gap-0 rounded-xl p-4 shadow-none">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <Link to={`/tours/${d.slug}`} target="_blank" className="font-medium hover:text-primary">{d.title}</Link>
                      <div className="text-sm text-muted-foreground">
                        {d.startDate && formatDate(d.startDate)} from {d.departureLocation ?? "Dhaka"}
                      </div>
                    </div>
                    <div className={cn("flex items-center gap-1.5 text-sm font-medium", d.covered ? "text-success" : "text-warning")}>
                      {d.covered ? <CheckCircle2 className="size-4" /> : <AlertTriangle className="size-4" />}
                      {d.travelers} booked, {d.seats} seats assigned
                    </div>
                  </div>
                  {d.vehicles.length ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {d.vehicles.map((v) => (
                        <li key={v._id} className={cn("flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm", v.status === "maintenance" && "border-warning/40 bg-warning/5")}>
                          <Bus className="size-3.5 text-primary" />
                          {v.name} <span className="text-muted-foreground">({v.capacity})</span>
                          {v.status === "maintenance" && <span className="text-xs text-warning">in maintenance</span>}
                          {v.driverPhone && <a href={`tel:${v.driverPhone}`} aria-label={`Call ${v.driverName}`} className="text-muted-foreground hover:text-primary"><Phone className="size-3.5" /></a>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-warning">No vehicle linked to this tour yet. Edit a vehicle and tick this tour.</p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <VehicleDialog open={formOpen} vehicle={editing} onOpenChange={setFormOpen} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description="It will be removed from the fleet and from every tour it was linked to."
        confirmLabel="Delete vehicle"
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await remove.mutateAsync(deleting._id);
            toast.success("Vehicle deleted");
          } catch (e) {
            toast.error(errorMessage(e));
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
