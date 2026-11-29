import { useState } from "react";
import { CheckCircle2, EyeOff, Flag, MessageSquareReply, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { SearchInput } from "@/components/dashboard/search-input";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Rating } from "@/components/dashboard/rating";
import { ReplyDialog } from "@/components/dashboard/reviews/reply-dialog";
import { reviews as initialReviews, type Review, type ReviewStatus } from "@/data/reviews";
import { formatDate, initials } from "@/lib/format";

export default function Reviews() {
  const [items, setItems] = useState(initialReviews);
  const [status, setStatus] = useState<"All" | ReviewStatus>("All");
  const [stars, setStars] = useState("all");
  const [query, setQuery] = useState("");
  const [replying, setReplying] = useState<Review | null>(null);

  const avg = items.reduce((s, r) => s + r.rating, 0) / items.length;
  const distribution = [5, 4, 3, 2, 1].map((n) => ({ stars: n, count: items.filter((r) => r.rating === n).length }));
  const pendingCount = items.filter((r) => r.status === "Pending").length;

  const filtered = items
    .filter((r) => status === "All" || r.status === status)
    .filter((r) => stars === "all" || r.rating === Number(stars))
    .filter((r) => !query.trim() || `${r.customer} ${r.tour} ${r.title} ${r.body}`.toLowerCase().includes(query.trim().toLowerCase()));

  const update = (id: string, patch: Partial<Review>, message: string) => {
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    toast.success(message);
  };

  return (
    <>
      <DemoBanner feature="Reviews & moderation" />
      <PageHeader title="Reviews & Feedback" description="Moderate guest reviews and respond publicly." />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="space-y-6">
          <Card className="rounded-2xl shadow-none">
            <CardHeader>
              <CardTitle>Overall rating</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-3">
                <span className="tabular text-4xl font-semibold tracking-tight">{avg.toFixed(1)}</span>
                <div className="pb-1">
                  <Rating value={avg} showValue={false} size="md" />
                  <div className="mt-1 text-xs text-muted-foreground">{items.length} reviews</div>
                </div>
              </div>
              <div className="mt-5 space-y-2">
                {distribution.map((d) => (
                  <button
                    type="button"
                    key={d.stars}
                    onClick={() => setStars(stars === String(d.stars) ? "all" : String(d.stars))}
                    className="flex w-full items-center gap-3 rounded-md text-sm transition-opacity hover:opacity-80"
                  >
                    <span className="w-8 text-left text-muted-foreground">{d.stars}★</span>
                    <Progress value={(d.count / items.length) * 100} className="h-2" />
                    <span className="tabular w-5 text-right text-muted-foreground">{d.count}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-none">
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Awaiting moderation</span>
                <span className="font-semibold">{pendingCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Reply rate</span>
                <span className="font-semibold">{Math.round((items.filter((r) => r.reply).length / items.length) * 100)}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Flagged</span>
                <span className="font-semibold text-destructive">{items.filter((r) => r.status === "Flagged").length}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0">
          <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <Tabs value={status} onValueChange={(v) => setStatus(v as typeof status)}>
              <TabsList>
                {(["All", "Published", "Pending", "Flagged"] as const).map((s) => (
                  <TabsTrigger key={s} value={s} className="px-3">
                    {s}
                    {s === "Pending" && pendingCount > 0 && (
                      <span className="ml-1 rounded-full bg-warning/15 px-1.5 text-[11px] text-warning">{pendingCount}</span>
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className="flex flex-col gap-2 sm:flex-row">
              <SearchInput value={query} onChange={setQuery} placeholder="Search reviews" />
              <Select value={stars} onValueChange={setStars}>
                <SelectTrigger className="w-full bg-card sm:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ratings</SelectItem>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} stars
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="No reviews here" />
          ) : (
            <div className="space-y-4">
              {filtered.map((r) => (
                <Card key={r.id} className="gap-0 rounded-2xl p-5 shadow-none">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-10">
                        <AvatarImage src={r.avatar} alt="" />
                        <AvatarFallback>{initials(r.customer)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{r.customer}</div>
                        <div className="text-xs text-muted-foreground">
                          {r.country} · {formatDate(r.date)}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Rating value={r.rating} showValue={false} />
                    <span className="text-xs text-muted-foreground">{r.tour}</span>
                  </div>
                  <h3 className="mt-2 font-semibold">{r.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.body}</p>

                  {r.reply && (
                    <div className="mt-4 rounded-xl border-l-2 border-primary bg-muted/50 p-3 text-sm">
                      <div className="mb-1 text-xs font-medium text-primary">Reply from TourPro</div>
                      {r.reply}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
                    <span className="mr-auto flex items-center gap-1 text-xs text-muted-foreground">
                      <ThumbsUp className="size-3.5" /> {r.helpful} found this helpful
                    </span>
                    <Button size="sm" variant="ghost" onClick={() => setReplying(r)}>
                      <MessageSquareReply /> {r.reply ? "Edit reply" : "Reply"}
                    </Button>
                    {r.status !== "Published" && (
                      <Button size="sm" variant="outline" onClick={() => update(r.id, { status: "Published" }, "Review published")}>
                        <CheckCircle2 /> Publish
                      </Button>
                    )}
                    {r.status === "Published" && (
                      <Button size="sm" variant="ghost" onClick={() => update(r.id, { status: "Pending" }, "Review hidden from the public site")}>
                        <EyeOff /> Hide
                      </Button>
                    )}
                    {r.status !== "Flagged" && (
                      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => update(r.id, { status: "Flagged" }, "Review flagged for follow-up")}>
                        <Flag /> Flag
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <ReplyDialog
        review={replying}
        onOpenChange={(open) => !open && setReplying(null)}
        onSubmit={(review, reply) => {
          update(review.id, { reply }, "Reply posted");
          setReplying(null);
        }}
      />
    </>
  );
}
