import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CheckCircle2, EyeOff, MessageSquareReply, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Rating } from "@/components/dashboard/rating";
import { ReplyDialog } from "@/components/dashboard/reviews/reply-dialog";
import { QueryError } from "@/components/public/query-state";
import { useAdminReviews, useDeleteReview, useModerateReview } from "@/api/reviews";
import { errorMessage } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import type { Review, ReviewStatus } from "@/types/api";

const LIMIT = 10;

export default function Reviews() {
  const [status, setStatus] = useState<"all" | ReviewStatus>("all");
  const [stars, setStars] = useState("all");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [replying, setReplying] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);

  // debounce the search box
  useEffect(() => {
    const t = window.setTimeout(() => setSearch(query.trim()), 350);
    return () => window.clearTimeout(t);
  }, [query]);
  useEffect(() => setPage(1), [status, stars, search]);

  const { data, isLoading, isError, error, refetch, isFetching } = useAdminReviews({
    page,
    limit: LIMIT,
    status: status === "all" ? undefined : status,
    rating: stars === "all" ? undefined : stars,
    searchTerm: search || undefined,
  });
  const moderate = useModerateReview();
  const remove = useDeleteReview();

  const stats = data?.stats;
  const items = data?.items ?? [];
  const totalPage = data?.meta?.totalPage ?? 1;
  const replyRate = stats?.total ? Math.round(((stats.total - stats.unreplied) / stats.total) * 100) : 0;

  const setReviewStatus = async (r: Review, next: ReviewStatus) => {
    try {
      await moderate.mutateAsync({ id: r._id, status: next });
      toast.success(next === "hidden" ? "Review hidden from the tour page" : "Review published");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader title="Reviews & Feedback" description="Moderate traveler reviews and reply publicly." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <div className="space-y-6">
          <Card className="rounded-xl shadow-none">
            <CardHeader>
              <CardTitle>Overall rating</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-14" />
              ) : (
                <div className="flex items-end gap-3">
                  <span className="tabular text-4xl font-semibold tracking-tight">{(stats?.average ?? 0).toFixed(1)}</span>
                  <div className="pb-1">
                    <Rating value={stats?.average ?? 0} showValue={false} size="md" />
                    <div className="mt-1 text-xs text-muted-foreground">{stats?.total ?? 0} reviews in total</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-none">
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Awaiting a reply</span>
                <span className="font-semibold">{stats?.unreplied ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Reply rate</span>
                <span className="font-semibold">{replyRate}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Hidden</span>
                <span className="font-semibold">{stats?.hidden ?? 0}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0">
          <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <Tabs value={status} onValueChange={(v) => setStatus(v as typeof status)}>
              <TabsList>
                <TabsTrigger value="all" className="px-3">All</TabsTrigger>
                <TabsTrigger value="published" className="px-3">Published</TabsTrigger>
                <TabsTrigger value="hidden" className="px-3">Hidden</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="flex flex-col gap-2 sm:flex-row">
              <SearchInput value={query} onChange={setQuery} placeholder="Search review text" />
              <Select value={stars} onValueChange={setStars}>
                <SelectTrigger className="w-full bg-card sm:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ratings</SelectItem>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} star{n > 1 && "s"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {isError ? (
            <QueryError error={error} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No reviews here"
              description={stats?.total ? "No reviews match these filters." : "Travelers can review a tour once their trip is completed."}
            />
          ) : (
            <div className={`space-y-4 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
              {items.map((r) => {
                const tour = typeof r.tour === "object" ? r.tour : null;
                return (
                  <Card key={r._id} className="gap-0 rounded-xl p-5 shadow-none">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-10">
                          <AvatarImage src={r.user?.picture} alt="" />
                          <AvatarFallback>{initials(r.user?.name ?? "?")}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{r.user?.name ?? "Deleted user"}</div>
                          <div className="text-xs text-muted-foreground">
                            {r.user?.email && <>{r.user.email} · </>}
                            {formatDate(r.createdAt)}
                          </div>
                        </div>
                      </div>
                      <Badge variant={r.status === "published" ? "secondary" : "outline"} className="rounded-full capitalize">
                        {r.status === "hidden" && <EyeOff />} {r.status}
                      </Badge>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Rating value={r.rating} showValue={false} />
                      {tour ? (
                        <Link to={`/tours/${tour.slug}#reviews`} className="text-xs text-muted-foreground hover:text-primary">
                          {tour.title}
                        </Link>
                      ) : (
                        <span className="text-xs text-muted-foreground">Tour removed</span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">{r.comment}</p>

                    {r.reply?.message && (
                      <div className="mt-4 rounded-xl border-l-2 border-primary bg-muted/50 p-3 text-sm">
                        <div className="mb-1 text-xs font-medium text-primary">Reply from TourPro · {formatDate(r.reply.repliedAt)}</div>
                        {r.reply.message}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t pt-4">
                      <Button size="sm" variant="ghost" onClick={() => setReplying(r)}>
                        <MessageSquareReply /> {r.reply?.message ? "Edit reply" : "Reply"}
                      </Button>
                      {r.status === "hidden" ? (
                        <Button size="sm" variant="outline" disabled={moderate.isPending} onClick={() => setReviewStatus(r, "published")}>
                          <CheckCircle2 /> Publish
                        </Button>
                      ) : (
                        <Button size="sm" variant="ghost" disabled={moderate.isPending} onClick={() => setReviewStatus(r, "hidden")}>
                          <EyeOff /> Hide
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleting(r)}>
                        <Trash2 /> Delete
                      </Button>
                    </div>
                  </Card>
                );
              })}

              {totalPage > 1 && (
                <div className="flex items-center justify-between pt-2 text-sm">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    Previous
                  </Button>
                  <span className="text-muted-foreground">
                    Page {page} of {totalPage}
                  </span>
                  <Button variant="outline" size="sm" disabled={page >= totalPage} onClick={() => setPage((p) => p + 1)}>
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ReplyDialog
        review={replying}
        onOpenChange={(open) => !open && setReplying(null)}
        onSubmit={async (review, reply) => {
          try {
            await moderate.mutateAsync({ id: review._id, reply });
            toast.success("Reply posted");
            setReplying(null);
          } catch (e) {
            toast.error(errorMessage(e));
          }
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this review?"
        description="It will be removed permanently and the tour's rating recalculated. Hiding it instead keeps it recoverable."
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
    </>
  );
}
