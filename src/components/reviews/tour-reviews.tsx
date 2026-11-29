import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { MessageSquareQuote, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Rating } from "@/components/dashboard/rating";
import { ReviewDialog } from "@/components/reviews/review-dialog";
import { useDeleteReview, useTourReviews } from "@/api/reviews";
import { useAuth } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import type { Review } from "@/types/api";

/** Public reviews block on the tour page (anchor: #reviews). */
export function TourReviews({ tourId, tourTitle }: { tourId: string; tourTitle: string }) {
  const { user } = useAuth();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useTourReviews(tourId, page);
  const remove = useDeleteReview();
  const [editing, setEditing] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);

  // links like /tours/<slug>#reviews (e.g. from the "trip completed" email) land here once loaded
  const loaded = !isLoading;
  useEffect(() => {
    if (loaded && location.hash === "#reviews") document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" });
  }, [loaded, location.hash]);

  const summary = data?.summary;
  const items = data?.items ?? [];
  const totalPage = data?.meta?.totalPage ?? 1;

  return (
    <section id="reviews" className="mt-12 scroll-mt-24">
      <h2 className="font-display text-[2rem] leading-tight">Traveler reviews</h2>

      {isLoading ? (
        <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
          <Skeleton className="h-44 rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
          </div>
        </div>
      ) : !summary?.count ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <MessageSquareQuote className="size-6" />
          </span>
          <p className="font-medium">No reviews yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Travelers can review this tour from{" "}
            <Link to="/account/bookings" className="font-medium text-primary hover:underline">
              My bookings
            </Link>{" "}
            once their trip is over.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 md:grid-cols-[240px_1fr]">
          <div className="h-fit rounded-2xl border bg-card p-5">
            <div className="flex items-end gap-2">
              <span className="tabular text-4xl font-semibold tracking-tight">{summary.average.toFixed(1)}</span>
              <span className="pb-1 text-sm text-muted-foreground">/ 5</span>
            </div>
            <Rating value={summary.average} showValue={false} size="md" className="mt-1" />
            <p className="mt-1 text-xs text-muted-foreground">
              {summary.count} review{summary.count > 1 && "s"}
            </p>
            <div className="mt-4 space-y-1.5">
              {([5, 4, 3, 2, 1] as const).map((n) => (
                <div key={n} className="flex items-center gap-2 text-xs">
                  <span className="flex w-6 items-center gap-0.5 text-muted-foreground">
                    {n}
                    <Star className="size-3" />
                  </span>
                  <Progress value={(summary.stars[n] / summary.count) * 100} className="h-1.5" />
                  <span className="tabular w-4 text-right text-muted-foreground">{summary.stars[n]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {items.map((r) => {
              const mine = user?._id === r.user?._id;
              return (
                <article key={r._id} className="rounded-2xl border bg-card p-5">
                  <div className="flex items-start gap-3">
                    <Avatar className="size-10">
                      <AvatarImage src={r.user?.picture} alt="" />
                      <AvatarFallback>{initials(r.user?.name ?? "Traveler")}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-medium">
                            {r.user?.name ?? "Traveler"} {mine && <span className="text-xs font-normal text-muted-foreground">(you)</span>}
                          </div>
                          <div className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</div>
                        </div>
                        <Rating value={r.rating} showValue={false} />
                      </div>
                      <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-pretty">{r.comment}</p>
                      {r.reply?.message && (
                        <div className="mt-4 rounded-xl border-l-2 border-primary bg-muted/50 p-3 text-sm">
                          <div className="mb-1 text-xs font-medium text-primary">Reply from TourPro</div>
                          <p className="text-muted-foreground">{r.reply.message}</p>
                        </div>
                      )}
                      {mine && (
                        <div className="mt-3 flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => setEditing(r)}>
                            <Pencil /> Edit
                          </Button>
                          <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleting(r)}>
                            <Trash2 /> Delete
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {totalPage > 1 && (
              <div className="flex items-center justify-between pt-2 text-sm">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Newer
                </Button>
                <span className="text-muted-foreground">
                  Page {page} of {totalPage}
                </span>
                <Button variant="outline" size="sm" disabled={page >= totalPage} onClick={() => setPage((p) => p + 1)}>
                  Older
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <ReviewDialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)} tourTitle={tourTitle} review={editing ?? undefined} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete your review?"
        description="This removes it from the tour page. You can't undo this."
        confirmLabel="Delete review"
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await remove.mutateAsync(deleting._id);
            toast.success("Review deleted");
          } catch (e) {
            toast.error(errorMessage(e));
          }
          setDeleting(null);
        }}
      />
    </section>
  );
}
