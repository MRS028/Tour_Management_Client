import { useEffect, useState } from "react";
import { Archive, ArchiveRestore, Inbox as InboxIcon, Loader2, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { QueryError } from "@/components/public/query-state";
import { useDeleteInquiry, useInquiries, useReplyInquiry, useSetInquiryStatus } from "@/api/inquiries";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Inquiry, InquiryStatus } from "@/types/api";

type Tab = "inbox" | InquiryStatus;
const TABS: { value: Tab; label: string }[] = [
  { value: "inbox", label: "Inbox" },
  { value: "new", label: "New" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
];

const STATUS_BADGE: Record<InquiryStatus, string> = {
  new: "bg-primary/10 text-primary",
  read: "bg-muted text-muted-foreground",
  replied: "bg-success/10 text-success",
  archived: "bg-muted text-muted-foreground",
};

export default function Inbox() {
  const [tab, setTab] = useState<Tab>("inbox");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [deleting, setDeleting] = useState<Inquiry | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setSearch(query.trim()), 350);
    return () => window.clearTimeout(t);
  }, [query]);

  const { data, isLoading, isError, error, refetch } = useInquiries({
    status: tab === "inbox" ? undefined : tab,
    searchTerm: search || undefined,
    limit: 50,
  });
  const setStatus = useSetInquiryStatus();
  const sendReply = useReplyInquiry();
  const remove = useDeleteInquiry();

  const items = data?.items ?? [];
  const selected = items.find((i) => i._id === selectedId) ?? null;

  const open = (inq: Inquiry) => {
    setSelectedId(inq._id);
    setReply("");
    if (inq.status === "new") setStatus.mutate({ id: inq._id, status: "read" });
  };

  const changeStatus = async (inq: Inquiry, status: InquiryStatus, message: string) => {
    try {
      await setStatus.mutateAsync({ id: inq._id, status });
      toast.success(message);
      if (status === "archived" && tab !== "archived") setSelectedId(null);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const submitReply = async () => {
    if (!selected || reply.trim().length < 5) return;
    try {
      await sendReply.mutateAsync({ id: selected._id, reply: reply.trim() });
      toast.success("Reply sent", { description: `Emailed to ${selected.email}` });
      setReply("");
    } catch (e) {
      toast.error("Reply not sent", { description: errorMessage(e) });
    }
  };

  return (
    <>
      <PageHeader title="Inbox" description="Messages from the contact form. Replies are emailed to the sender." />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={tab} onValueChange={(v) => { setTab(v as Tab); setSelectedId(null); }}>
          <TabsList>
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="gap-1.5 px-3">
                {t.label}
                {t.value === "new" && !!data?.byStatus.new && (
                  <span className="tabular rounded-full bg-primary/15 px-1.5 text-[11px] text-primary">{data.byStatus.new}</span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <SearchInput value={query} onChange={setQuery} placeholder="Search name, email or text" />
      </div>

      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={InboxIcon} title="No messages" description={search ? "Nothing matches your search." : "Messages sent from the Contact page show up here."} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
          <Card className="gap-0 overflow-hidden rounded-xl p-0 shadow-none">
            <ul className="max-h-[70vh] divide-y overflow-y-auto">
              {items.map((inq) => (
                <li key={inq._id}>
                  <button
                    type="button"
                    onClick={() => open(inq)}
                    className={cn(
                      "w-full px-4 py-3 text-left transition-colors hover:bg-muted/60",
                      selectedId === inq._id && "bg-muted",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("truncate text-sm", inq.status === "new" ? "font-semibold" : "font-medium")}>{inq.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{formatDate(inq.createdAt)}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      {inq.status === "new" && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                      <span className="truncate">{inq.topic}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{inq.message}</p>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          {selected ? (
            <Card className="gap-0 rounded-xl p-5 shadow-none">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold">{selected.topic}</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {selected.name} · <a href={`mailto:${selected.email}`} className="hover:text-primary">{selected.email}</a>
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDate(selected.createdAt)}</p>
                </div>
                <Badge className={cn("rounded-full border-0 capitalize", STATUS_BADGE[selected.status])}>{selected.status}</Badge>
              </div>

              <p className="mt-5 text-sm leading-relaxed whitespace-pre-line">{selected.message}</p>

              {selected.reply?.message && (
                <div className="mt-5 rounded-xl border-l-2 border-primary bg-muted/50 p-3 text-sm">
                  <div className="mb-1 text-xs font-medium text-primary">
                    Replied{selected.reply.by?.name && ` by ${selected.reply.by.name}`} · {formatDate(selected.reply.repliedAt)}
                  </div>
                  <p className="whitespace-pre-line text-muted-foreground">{selected.reply.message}</p>
                </div>
              )}

              <div className="mt-5 space-y-2 border-t pt-5">
                <label htmlFor="inbox-reply" className="text-sm font-medium">
                  {selected.reply?.message ? "Send another reply" : "Reply by email"}
                </label>
                <Textarea
                  id="inbox-reply"
                  rows={5}
                  maxLength={3000}
                  className="resize-none"
                  placeholder={`Write to ${selected.name.split(" ")[0]}…`}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {selected.status === "archived" ? (
                      <Button size="sm" variant="ghost" onClick={() => changeStatus(selected, "read", "Moved back to inbox")}>
                        <ArchiveRestore /> Unarchive
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => changeStatus(selected, "archived", "Archived")}>
                        <Archive /> Archive
                      </Button>
                    )}
                    {selected.status !== "new" && selected.status !== "archived" && (
                      <Button size="sm" variant="ghost" onClick={() => changeStatus(selected, "new", "Marked as unread")}>
                        <Mail /> Mark unread
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleting(selected)}>
                      <Trash2 /> Delete
                    </Button>
                  </div>
                  <Button size="sm" disabled={reply.trim().length < 5 || sendReply.isPending} onClick={submitReply}>
                    {sendReply.isPending ? <Loader2 className="animate-spin" /> : <Reply />} Send reply
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="hidden items-center justify-center rounded-xl p-10 text-center text-sm text-muted-foreground shadow-none lg:flex">
              <MailOpen className="mb-2 size-8 opacity-40" />
              Select a message to read and reply.
            </Card>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this message?"
        description="It will be removed permanently. Archiving keeps it out of the inbox but recoverable."
        confirmLabel="Delete message"
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await remove.mutateAsync(deleting._id);
            toast.success("Message deleted");
            setSelectedId(null);
          } catch (e) {
            toast.error(errorMessage(e));
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
