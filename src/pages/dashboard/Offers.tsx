import { useState } from "react";
import { BadgePercent, Eye, EyeOff, MoreHorizontal, Pencil, Plus, Power, TicketPercent, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { QueryError } from "@/components/public/query-state";
import { CouponDialog } from "@/components/dashboard/coupons/coupon-dialog";
import { describeDiscount, useCoupons, useDeleteCoupon, useSaveCoupon } from "@/api/coupons";
import { errorMessage } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Coupon } from "@/types/api";

/** running / scheduled / expired / used up / off */
const stateOf = (c: Coupon) => {
  const now = Date.now();
  if (!c.active) return { label: "Off", tone: "bg-muted text-muted-foreground" };
  if (c.endsAt && new Date(c.endsAt).getTime() < now) return { label: "Expired", tone: "bg-muted text-muted-foreground" };
  if (c.startsAt && new Date(c.startsAt).getTime() > now) return { label: "Scheduled", tone: "bg-info/10 text-info" };
  if (c.usageLimit && (c.uses ?? 0) >= c.usageLimit) return { label: "Used up", tone: "bg-warning/15 text-warning" };
  return { label: "Running", tone: "bg-success/10 text-success" };
};

const appliesTo = (c: Coupon) =>
  c.tours.length ? c.tours.map((t) => t.title).join(", ") : c.divisions.length ? c.divisions.map((d) => d.name).join(", ") : "Every tour";

const dates = (c: Coupon) =>
  c.startsAt || c.endsAt ? `${c.startsAt ? formatDate(c.startsAt) : "Now"} – ${c.endsAt ? formatDate(c.endsAt) : "no end"}` : "Always";

/** Edit / switch on-off / public-private / delete — the same menu on phone cards and table rows. */
function OfferActions({ c, onEdit, onPatch, onDelete }: { c: Coupon; onEdit: () => void; onPatch: (body: Partial<Coupon>, message: string) => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${c.code}`}><MoreHorizontal /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={onEdit}><Pencil /> Edit</DropdownMenuItem>
        <DropdownMenuItem onClick={() => onPatch({ active: !c.active }, c.active ? `${c.code} switched off` : `${c.code} is active`)}>
          <Power /> {c.active ? "Switch off" : "Switch on"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onPatch({ isPublic: !c.isPublic }, c.isPublic ? `${c.code} hidden from the Offers page` : `${c.code} shown on the Offers page`)}>
          {c.isPublic ? <><EyeOff /> Make private</> : <><Eye /> Show on Offers page</>}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onDelete}><Trash2 /> Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function OffersAdmin() {
  const { data, isLoading, isError, error, refetch } = useCoupons();
  const save = useSaveCoupon();
  const remove = useDeleteCoupon();
  const [editing, setEditing] = useState<Coupon | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Coupon | null>(null);

  const coupons = data ?? [];
  const running = coupons.filter((c) => stateOf(c).label === "Running").length;
  const uses = coupons.reduce((s, c) => s + (c.uses ?? 0), 0);
  const given = coupons.reduce((s, c) => s + (c.discountGiven ?? 0), 0);

  const open = (c?: Coupon) => {
    setEditing(c);
    setFormOpen(true);
  };
  const patch = async (c: Coupon, body: Partial<Coupon>, message: string) => {
    try {
      await save.mutateAsync({ id: c._id, ...(body as object) });
      toast.success(message);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader title="Offers & promo codes" description="Discounts travelers can apply when booking. Public ones also appear on the Offers page." actions={<Button onClick={() => open()}><Plus /> New offer</Button>} />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Offers" value={data ? String(coupons.length) : "—"} icon={TicketPercent} />
        <StatCard label="Running now" value={data ? String(running) : "—"} icon={BadgePercent} />
        <StatCard label="Times used" value={data ? String(uses) : "—"} icon={Power} />
        <StatCard label="Discount given" value={data ? formatBDT(given) : "—"} icon={Wallet} />
      </div>

      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-72 rounded-xl" />
      ) : !coupons.length ? (
        <EmptyState icon={TicketPercent} title="No offers yet" description="Create a promo code for a season, a region or a single trip." action={<Button onClick={() => open()}><Plus /> New offer</Button>} />
      ) : (
        <>
        {/* phones: one card per offer */}
        <ul className="space-y-3 md:hidden">
          {coupons.map((c) => {
            const st = stateOf(c);
            return (
              <li key={c._id}>
                <Card className="gap-3 rounded-xl p-4 shadow-none">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold break-all">{c.code}</span>
                        <Badge className={cn("rounded-full border-0", st.tone)}>{st.label}</Badge>
                        {!c.isPublic && <Badge variant="outline" className="rounded-full text-[11px]">Private</Badge>}
                      </div>
                      {c.title && <p className="mt-0.5 text-sm text-muted-foreground">{c.title}</p>}
                    </div>
                    <OfferActions c={c} onEdit={() => open(c)} onPatch={(body, message) => patch(c, body, message)} onDelete={() => setDeleting(c)} />
                  </div>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div>
                      <dt className="text-xs text-muted-foreground">Discount</dt>
                      <dd className="font-medium">{describeDiscount(c)}</dd>
                      {c.minSpend ? <dd className="text-xs text-muted-foreground">over {formatBDT(c.minSpend)}</dd> : null}
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Used</dt>
                      <dd className="tabular font-medium">
                        {c.uses ?? 0}
                        {c.usageLimit ? <span className="font-normal text-muted-foreground"> / {c.usageLimit}</span> : null}
                      </dd>
                      {!!c.discountGiven && <dd className="text-xs text-muted-foreground">{formatBDT(c.discountGiven)} off</dd>}
                    </div>
                    <div className="col-span-2">
                      <dt className="text-xs text-muted-foreground">Applies to</dt>
                      <dd className="line-clamp-2">{appliesTo(c)}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-xs text-muted-foreground">Dates</dt>
                      <dd>{dates(c)}</dd>
                    </div>
                  </dl>
                </Card>
              </li>
            );
          })}
        </ul>

        {/* tablets and up: the full table */}
        <Card className="hidden gap-0 overflow-hidden rounded-xl p-0 shadow-none md:flex">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead className="hidden lg:table-cell">Applies to</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead className="text-right">Used</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((c) => {
                const st = stateOf(c);
                return (
                  <TableRow key={c._id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold">{c.code}</span>
                        {!c.isPublic && <Badge variant="outline" className="rounded-full text-[11px]">Private</Badge>}
                      </div>
                      <div className="text-xs text-muted-foreground">{c.title}</div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {describeDiscount(c)}
                      {c.minSpend ? <div className="text-xs text-muted-foreground">over {formatBDT(c.minSpend)}</div> : null}
                    </TableCell>
                    <TableCell className="hidden max-w-52 text-sm whitespace-normal text-muted-foreground lg:table-cell">
                      <span className="line-clamp-2">{appliesTo(c)}</span>
                    </TableCell>
                    <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                      {c.startsAt || c.endsAt ? `${c.startsAt ? formatDate(c.startsAt) : "Now"} – ${c.endsAt ? formatDate(c.endsAt) : "no end"}` : "Always"}
                    </TableCell>
                    <TableCell className="tabular text-right">
                      {c.uses ?? 0}
                      {c.usageLimit ? <span className="text-muted-foreground"> / {c.usageLimit}</span> : null}
                      {!!c.discountGiven && <div className="text-xs text-muted-foreground">{formatBDT(c.discountGiven)} off</div>}
                    </TableCell>
                    <TableCell><Badge className={cn("rounded-full border-0", st.tone)}>{st.label}</Badge></TableCell>
                    <TableCell>
                      <OfferActions c={c} onEdit={() => open(c)} onPatch={(body, message) => patch(c, body, message)} onDelete={() => setDeleting(c)} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
        </>
      )}

      <CouponDialog open={formOpen} coupon={editing} onOpenChange={setFormOpen} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.code}?`}
        description="Codes that were already used can't be deleted (past invoices refer to them) — switch them off instead."
        confirmLabel="Delete offer"
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await remove.mutateAsync(deleting._id);
            toast.success("Offer deleted");
          } catch (e) {
            toast.error(errorMessage(e));
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
