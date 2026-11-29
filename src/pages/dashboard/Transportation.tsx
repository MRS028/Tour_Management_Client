import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowRight, Bus, Gauge, MoreHorizontal, Plus, Users, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge, type Tone } from "@/components/dashboard/status-badge";
import { DataTable } from "@/components/data-table/data-table";
import { inArrayFilter } from "@/components/data-table/filters";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { VEHICLE_STATUSES, VEHICLE_TYPES, transfersToday, vehicles as initialVehicles, type Vehicle, type VehicleStatus } from "@/data/operations";
import { formatDate, MOCK_TODAY } from "@/lib/format";
import { cn } from "@/lib/utils";

const transferTone: Record<string, Tone> = { Scheduled: "neutral", "En route": "info", Completed: "success" };

export default function Transportation() {
  const [fleet, setFleet] = useState(initialVehicles);

  const setStatus = (v: Vehicle, status: VehicleStatus) => {
    setFleet((prev) => prev.map((x) => (x.id === v.id ? { ...x, status } : x)));
    toast.success(`${v.name} marked as ${status.toLowerCase()}`);
  };

  const columns = useMemo<ColumnDef<Vehicle>[]>(
    () => [
      {
        accessorKey: "name",
        meta: { label: "Vehicle" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Vehicle" />,
        cell: ({ row }) => (
          <div className="flex min-w-44 items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Bus className="size-4" />
            </span>
            <div>
              <div className="font-medium">{row.original.name}</div>
              <div className="font-mono text-xs text-muted-foreground">{row.original.plate}</div>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "type",
        meta: { label: "Type" },
        header: "Type",
        cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{row.original.type}</span>,
        filterFn: inArrayFilter as never,
      },
      {
        accessorKey: "capacity",
        meta: { label: "Capacity" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Seats" />,
        cell: ({ row }) => <span className="tabular">{row.original.capacity}</span>,
      },
      { accessorKey: "driver", meta: { label: "Driver" }, header: "Driver", cell: ({ row }) => <span className="whitespace-nowrap">{row.original.driver}</span> },
      { accessorKey: "base", meta: { label: "Base" }, header: "Base", cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{row.original.base}</span> },
      {
        accessorKey: "utilization",
        meta: { label: "Utilization" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Utilization" />,
        cell: ({ row }) => (
          <div className="flex w-32 items-center gap-2">
            <Progress value={row.original.utilization} className="h-1.5" />
            <span className="tabular w-9 text-xs text-muted-foreground">{row.original.utilization}%</span>
          </div>
        ),
      },
      {
        accessorKey: "nextService",
        meta: { label: "Next service" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Next service" />,
        cell: ({ row }) => {
          const soon = new Date(row.original.nextService).getTime() - new Date(MOCK_TODAY).getTime() < 7 * 864e5;
          return <span className={cn("whitespace-nowrap", soon ? "font-medium text-warning" : "text-muted-foreground")}>{formatDate(row.original.nextService)}</span>;
        },
      },
      {
        accessorKey: "status",
        meta: { label: "Status" },
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
        filterFn: inArrayFilter as never,
      },
      {
        id: "actions",
        enableHiding: false,
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Vehicle actions">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {VEHICLE_STATUSES.filter((s) => s !== row.original.status).map((s) => (
                <DropdownMenuItem key={s} onClick={() => setStatus(row.original, s)}>
                  Mark as {s.toLowerCase()}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [],
  );

  const inService = fleet.filter((v) => v.status === "In Service").length;
  const maintenance = fleet.filter((v) => v.status === "Maintenance").length;
  const avgUtil = Math.round(fleet.reduce((s, v) => s + v.utilization, 0) / fleet.length);
  const seats = fleet.reduce((s, v) => s + v.capacity, 0);

  return (
    <>
      <DemoBanner feature="Fleet and transfer management" />
      <PageHeader
        title="Transportation"
        description="Fleet, drivers and today's transfers across all destinations."
        actions={
          <Button onClick={() => toast.info("Fleet onboarding link copied", { description: "Share it with the transport partner to register a vehicle." })}>
            <Plus /> Add vehicle
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Fleet size" value={String(fleet.length)} icon={Bus} change={4.0} />
        <StatCard label="In service now" value={String(inService)} icon={Users} change={12.5} comparison="vs yesterday" />
        <StatCard label="In maintenance" value={String(maintenance)} icon={Wrench} change={-1} lowerIsBetter />
        <StatCard label="Avg. utilization" value={`${avgUtil}%`} icon={Gauge} change={3.4} comparison={`${seats} seats total`} />
      </div>

      <Tabs defaultValue="fleet">
        <TabsList className="mb-4">
          <TabsTrigger value="fleet" className="px-4">Fleet</TabsTrigger>
          <TabsTrigger value="transfers" className="px-4">Today's transfers</TabsTrigger>
        </TabsList>

        <TabsContent value="fleet">
          <DataTable
            columns={columns}
            data={fleet}
            searchPlaceholder="Search vehicle, plate or driver"
            searchKeys={["name", "plate", "driver", "base"]}
            initialVisibility={{ base: false }}
            filters={[
              { columnId: "status", title: "Status", options: VEHICLE_STATUSES },
              { columnId: "type", title: "Type", options: VEHICLE_TYPES },
            ]}
          />
        </TabsContent>

        <TabsContent value="transfers">
          <Card className="rounded-2xl shadow-none">
            <CardHeader>
              <CardTitle>Transfer schedule</CardTitle>
              <CardDescription>{formatDate(MOCK_TODAY)} · {transfersToday.length} transfers</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {transfersToday.map((t) => {
                const vehicle = fleet.find((v) => v.id === t.vehicleId);
                return (
                  <div key={t.id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center">
                    <div className="tabular w-16 shrink-0 text-lg font-semibold">{t.time}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-medium">
                        {t.from} <ArrowRight className="size-4 text-muted-foreground" /> {t.to}
                      </div>
                      <div className="mt-0.5 text-sm text-muted-foreground">
                        {t.tour} · {vehicle?.name} ({vehicle?.driver})
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Users className="size-4" /> {t.passengers}
                      </span>
                      <StatusBadge status={t.state} tone={transferTone[t.state]} />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
