import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Compass, ExternalLink, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AssignGuidesDialog } from "@/components/dashboard/tours/assign-guides-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TourFormDialog } from "@/components/dashboard/tours/tour-form-dialog";
import { TourTypesPanel } from "@/components/dashboard/tours/tour-types-panel";
import { QueryError } from "@/components/public/query-state";
import { Pager } from "@/components/pager";
import { useDeleteTour, useTours, useTourTypes } from "@/api/tours";
import { useDivisions } from "@/api/divisions";
import { useDebounced } from "@/hooks/useDebounced";
import { errorMessage } from "@/lib/api";
import { formatBDT, formatShortDate } from "@/lib/format";
import { isUpcoming, tourImage } from "@/lib/tour";
import type { Tour } from "@/types/api";

const SORTS = { "-createdAt": "Newest", startDate: "Departure date", costFrom: "Price: low to high", "-costFrom": "Price: high to low", title: "Title A–Z" } as const;

export default function Tours() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState("tours");
  const [q, setQ] = useState("");
  const searchTerm = useDebounced(q);
  const [division, setDivision] = useState("all");
  const [tourType, setTourType] = useState("all");
  const [sort, setSort] = useState<keyof typeof SORTS>("-createdAt");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Tour | undefined>();
  const [deleting, setDeleting] = useState<Tour | null>(null);
  const [assigning, setAssigning] = useState<Tour | null>(null);

  const { data: divisions } = useDivisions();
  const { data: tourTypes } = useTourTypes();
  const tours = useTours({ searchTerm, division, tourType, sort, page, limit: 10 });
  const remove = useDeleteTour();

  // reset to page 1 whenever a filter changes
  useEffect(() => setPage(1), [searchTerm, division, tourType, sort]);

  // "New tour" links elsewhere in the app open the form via ?new=1
  const wantsNew = searchParams.get("new") === "1";
  useEffect(() => {
    if (wantsNew) {
      setEditing(undefined);
      setFormOpen(true);
    }
  }, [wantsNew]);

  const openForm = (tour?: Tour) => {
    setEditing(tour);
    setFormOpen(true);
  };

  const closeForm = (open: boolean) => {
    setFormOpen(open);
    if (!open && searchParams.has("new")) setSearchParams({}, { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Tours & Packages"
        description="Create, price and publish the tours shown on your website."
        actions={
          <Button onClick={() => openForm()}>
            <Plus /> Add new tour
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-5">
          <TabsTrigger value="tours" className="px-4">Tours {tours.data && <span className="ml-1 text-muted-foreground">({tours.data.meta.total})</span>}</TabsTrigger>
          <TabsTrigger value="types" className="px-4">Tour types</TabsTrigger>
        </TabsList>

        <TabsContent value="tours">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
            <SearchInput value={q} onChange={setQ} placeholder="Search title, location, description" className="lg:w-80" />
            <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
              <Select value={division} onValueChange={setDivision}>
                <SelectTrigger className="w-40 bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All divisions</SelectItem>
                  {divisions?.data.map((d) => <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={tourType} onValueChange={setTourType}>
                <SelectTrigger className="w-44 bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  {tourTypes?.map((t) => <SelectItem key={t._id} value={t._id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as keyof typeof SORTS)}>
                <SelectTrigger className="w-44 bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(SORTS).map(([k, label]) => <SelectItem key={k} value={k}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {tours.isError ? (
            <QueryError error={tours.error} onRetry={() => tours.refetch()} />
          ) : !tours.isLoading && tours.data?.meta.total === 0 ? (
            <EmptyState title="No tours found" description="Try another filter, or add your first tour." action={<Button onClick={() => openForm()}><Plus /> Add tour</Button>} />
          ) : (
            <Card className={`overflow-hidden rounded-2xl py-0 shadow-none ${tours.isFetching && !tours.isLoading ? "opacity-70" : ""}`}>
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="pl-4">Tour</TableHead>
                    <TableHead>Division</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Group</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tours.isLoading
                    ? Array.from({ length: 6 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell colSpan={8} className="pl-4"><Skeleton className="h-11" /></TableCell>
                        </TableRow>
                      ))
                    : tours.data?.data.map((t) => (
                        <TableRow key={t._id}>
                          <TableCell className="pl-4">
                            <div className="flex min-w-56 items-center gap-3">
                              <img src={tourImage(t)} alt="" className="h-11 w-14 shrink-0 rounded-lg bg-muted object-cover" />
                              <div className="min-w-0">
                                <button type="button" onClick={() => openForm(t)} className="block max-w-64 truncate text-left font-medium hover:text-primary">
                                  {t.title}
                                </button>
                                <div className="truncate text-xs text-muted-foreground">{t.location ?? "—"}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{t.division?.name ?? "—"}</TableCell>
                          <TableCell className="whitespace-nowrap text-muted-foreground">{t.tourType?.name ?? "—"}</TableCell>
                          <TableCell className="whitespace-nowrap text-muted-foreground">
                            {t.startDate ? formatShortDate(t.startDate) : "—"}
                            {t.endDate && ` – ${formatShortDate(t.endDate)}`}
                          </TableCell>
                          <TableCell className="tabular text-muted-foreground">{t.maxGuest ?? "—"}</TableCell>
                          <TableCell className="tabular font-medium">{t.costFrom ? formatBDT(t.costFrom) : "—"}</TableCell>
                          <TableCell>
                            {isUpcoming(t) ? <StatusBadge status="Upcoming" tone="success" /> : <StatusBadge status="Departed" tone="neutral" />}
                          </TableCell>
                          <TableCell className="pr-4">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon-sm" aria-label="Tour actions"><MoreHorizontal /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44 rounded-xl">
                                <DropdownMenuItem asChild>
                                  <Link to={`/tours/${t.slug}`} target="_blank"><ExternalLink /> View on site</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => openForm(t)}><Pencil /> Edit</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setAssigning(t)}><Compass /> Assign guides</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive" onClick={() => setDeleting(t)}><Trash2 /> Delete</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                </TableBody>
              </Table>
            </Card>
          )}
          <Pager className="mt-4" meta={tours.data?.meta} onPage={setPage} />
        </TabsContent>

        <TabsContent value="types">
          <TourTypesPanel />
        </TabsContent>
      </Tabs>

      <TourFormDialog open={formOpen} onOpenChange={closeForm} tour={editing} />
      <AssignGuidesDialog tour={assigning} onOpenChange={(o) => !o && setAssigning(null)} />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this tour?"
        description={`"${deleting?.title}" and its images will be removed. Tours with active bookings can't be deleted.`}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await remove.mutateAsync(deleting._id);
            toast.success("Tour deleted", { description: deleting.title });
          } catch (e) {
            toast.error("Couldn't delete the tour", { description: errorMessage(e) });
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
