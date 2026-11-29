import { useState } from "react";
import { Link } from "react-router";
import { BadgeCheck, Check, Clock, ExternalLink, IdCard, Loader2, Lock, ShieldAlert, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { QueryError } from "@/components/public/query-state";
import { useAdminSettings } from "@/api/settings";
import { useIdentityDetail, useIdentityQueue, useReviewIdentity, type IdentityStatus } from "@/api/identity";
import { errorMessage } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";

const TABS: { value: IdentityStatus; label: string }[] = [
  { value: "pending", label: "Waiting" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const QUICK_REASONS = ["Photo is blurry or cut off", "Selfie doesn't match the NID photo", "NID number doesn't match the card", "Not a valid NID"];

/** Admin → ID verification queue. */
export default function Verifications() {
  const [tab, setTab] = useState<IdentityStatus>("pending");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isLoading, isError, error, refetch } = useIdentityQueue(tab, page);
  const settings = useAdminSettings();
  const counts = data?.meta?.counts ?? {};
  const mode = (settings.data as { verification?: { mode: string } } | undefined)?.verification?.mode;

  return (
    <>
      <PageHeader
        title="ID verification"
        description="Check travelers' NID and selfie. Photos are private and every view is recorded in the activity log."
        actions={
          <Button asChild variant="outline">
            <Link to="/admin/settings?tab=verification">Mode: {mode ?? "…"}</Link>
          </Button>
        }
      />

      <Tabs
        value={tab}
        onValueChange={(v) => {
          setTab(v as IdentityStatus);
          setPage(1);
        }}
        className="mb-4"
      >
        <TabsList>
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="gap-1.5">
              {t.label}
              {!!counts[t.value] && <span className="tabular rounded-full bg-muted px-1.5 text-xs">{counts[t.value]}</span>}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isError ? (
        <QueryError error={error} onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : !data?.items.length ? (
        <EmptyState
          icon={tab === "pending" ? BadgeCheck : IdCard}
          title={tab === "pending" ? "Nothing waiting" : `No ${tab} IDs`}
          description={tab === "pending" ? "New submissions appear here, and you'll get a notification." : "They'll show up here once reviewed."}
        />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <ul className="divide-y">
            {data.items.map((u) => (
              <li key={u._id}>
                <button type="button" onClick={() => setOpenId(u._id)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50">
                  <Avatar className="size-9">
                    <AvatarImage src={u.picture} alt="" />
                    <AvatarFallback>{initials(u.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{u.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{u.email}</div>
                  </div>
                  <div className="hidden text-right text-xs text-muted-foreground sm:block">
                    {tab === "pending" ? (
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" /> sent {u.identity.submittedAt ? formatDate(u.identity.submittedAt) : "—"}
                      </span>
                    ) : (
                      <span>
                        {u.identity.reviewedAt ? formatDate(u.identity.reviewedAt) : "—"}
                        {u.identity.reviewedBy?.name && ` · ${u.identity.reviewedBy.name}`}
                      </span>
                    )}
                    {tab === "rejected" && u.identity.rejectionReason && <div className="max-w-56 truncate">{u.identity.rejectionReason}</div>}
                  </div>
                  <span className="text-sm font-medium text-primary">{tab === "pending" ? "Review" : "View"}</span>
                </button>
              </li>
            ))}
          </ul>
          {(data.meta?.totalPage ?? 1) > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-2 text-sm text-muted-foreground">
              <span>
                Page {page} of {data.meta?.totalPage}
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button size="sm" variant="outline" disabled={page >= (data.meta?.totalPage ?? 1)} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <ReviewSheet userId={openId} onClose={() => setOpenId(null)} />
    </>
  );
}

function ReviewSheet({ userId, onClose }: { userId: string | null; onClose: () => void }) {
  const { data, isLoading, isError, error } = useIdentityDetail(userId);
  const review = useReviewIdentity();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  const close = () => {
    setRejecting(false);
    setReason("");
    onClose();
  };

  const decide = async (decision: "approve" | "reject") => {
    if (!userId) return;
    try {
      await review.mutateAsync({ userId, decision, reason: decision === "reject" ? reason : undefined });
      toast.success(decision === "approve" ? "ID approved" : "ID rejected", { description: "The traveler has been notified by email." });
      close();
    } catch (e) {
      toast.error("Couldn't save the decision", { description: errorMessage(e) });
    }
  };

  const pending = data?.identity.status === "pending";

  return (
    <Sheet open={!!userId} onOpenChange={(o) => !o && close()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b">
          <SheetTitle>{data?.user.name ?? "ID verification"}</SheetTitle>
          <SheetDescription className="flex items-center gap-1.5">
            <Lock className="size-3.5" /> Photo links expire in 10 minutes. This view is recorded.
          </SheetDescription>
        </SheetHeader>

        {isError ? (
          <p className="p-4 text-sm text-destructive">{errorMessage(error)}</p>
        ) : isLoading || !data ? (
          <div className="space-y-3 p-4">
            <Skeleton className="h-16" />
            <Skeleton className="aspect-[4/3]" />
          </div>
        ) : (
          <div className="space-y-5 p-4">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-xl bg-muted/50 p-3 text-sm">
              <dt className="text-muted-foreground">NID number</dt>
              <dd className="font-mono">{data.identity.nidNumber}</dd>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="truncate">{data.user.email}</dd>
              {data.user.phone && (
                <>
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd>{data.user.phone}</dd>
                </>
              )}
              <dt className="text-muted-foreground">Member since</dt>
              <dd>{data.user.createdAt ? formatDate(data.user.createdAt) : "—"}</dd>
              <dt className="text-muted-foreground">Sent</dt>
              <dd>{data.identity.submittedAt ? formatDate(data.identity.submittedAt) : "—"}</dd>
              {data.identity.status !== "pending" && (
                <>
                  <dt className="text-muted-foreground">Decision</dt>
                  <dd className="capitalize">
                    {data.identity.status}
                    {data.identity.reviewedBy?.name && ` by ${data.identity.reviewedBy.name}`}
                    {data.identity.rejectionReason && ` — ${data.identity.rejectionReason}`}
                  </dd>
                </>
              )}
            </dl>

            {/* the selfie next to the NID front is the comparison that matters */}
            <div className="grid grid-cols-2 gap-3">
              <Photo label="Selfie" src={data.images.selfie} />
              <Photo label="NID — front" src={data.images.nidFront} />
            </div>
            <Photo label="NID — back" src={data.images.nidBack} />

            {rejecting && (
              <div className="space-y-2">
                <div className="text-sm font-medium">Reason (sent to the traveler)</div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REASONS.map((r) => (
                    <button key={r} type="button" onClick={() => setReason(r)} className="rounded-full border px-2.5 py-1 text-xs hover:bg-muted">
                      {r}
                    </button>
                  ))}
                </div>
                <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={300} placeholder="What should they fix?" />
              </div>
            )}
          </div>
        )}

        {pending && (
          <SheetFooter className="flex-row justify-end gap-2 border-t">
            {rejecting ? (
              <>
                <Button variant="outline" onClick={() => setRejecting(false)} disabled={review.isPending}>
                  Back
                </Button>
                <Button variant="destructive" onClick={() => decide("reject")} disabled={review.isPending || reason.trim().length < 5}>
                  {review.isPending ? <Loader2 className="animate-spin" /> : <ShieldAlert />} Reject
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setRejecting(true)}>
                  <X /> Reject…
                </Button>
                <Button onClick={() => decide("approve")} disabled={review.isPending}>
                  {review.isPending ? <Loader2 className="animate-spin" /> : <Check />} Approve
                </Button>
              </>
            )}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Photo({ label, src }: { label: string; src: string | null }) {
  return (
    <figure className="space-y-1">
      <figcaption className="flex items-center justify-between text-xs text-muted-foreground">
        {label}
        {src && (
          <a href={src} target="_blank" rel="noreferrer noopener" className="flex items-center gap-1 hover:text-primary">
            Full size <ExternalLink className="size-3" />
          </a>
        )}
      </figcaption>
      {src ? (
        <img src={src} alt={label} referrerPolicy="no-referrer" className="aspect-[4/3] w-full rounded-xl border bg-muted object-contain" />
      ) : (
        <div className="grid aspect-[4/3] place-items-center rounded-xl border bg-muted text-xs text-muted-foreground">Missing</div>
      )}
    </figure>
  );
}
