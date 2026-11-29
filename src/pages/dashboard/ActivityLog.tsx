import { useState } from "react";
import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { QueryError } from "@/components/public/query-state";
import { useAuditLog, type AuditEntry } from "@/api/admin";
import { useAuth } from "@/hooks/useAuth";

const METHOD_TONE: Record<string, string> = {
  POST: "bg-success/10 text-success",
  PATCH: "bg-info/10 text-info",
  PUT: "bg-info/10 text-info",
  DELETE: "bg-destructive/10 text-destructive",
  GET: "bg-muted text-muted-foreground",
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** "update user" + {target, role: "GUIDE"} → "role: GUIDE" */
const summary = (d?: Record<string, unknown>) =>
  Object.entries(d ?? {})
    .filter(([k]) => k !== "target")
    .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
    .join(" · ");

/** Super admin → every change made by admins (kept for a year). */
export default function ActivityLog() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [actor, setActor] = useState<AuditEntry["actor"]>(null);
  const isSuper = user?.role === "SUPER_ADMIN";
  const { data, isLoading, isError, error, refetch } = useAuditLog(page, actor?._id);

  if (!isSuper) {
    return (
      <>
        <PageHeader title="Activity log" />
        <EmptyState icon={History} title="Super admin only" description="Ask the super admin if you need to see who changed what." />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Activity log"
        description="Every change made by admins, plus each time someone opens a traveler's ID documents. Entries are kept for one year."
        actions={
          actor && (
            <Button variant="outline" onClick={() => { setActor(null); setPage(1); }}>
              Showing {actor.name} · clear
            </Button>
          )
        }
      />

      {isError ? (
        <QueryError error={error} onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-96 rounded-xl" />
      ) : !data?.items.length ? (
        <EmptyState icon={History} title="No activity yet" description="Admin changes will be listed here." />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-36">When</TableHead>
                <TableHead>Who</TableHead>
                <TableHead>What</TableHead>
                <TableHead className="hidden lg:table-cell">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((e) => (
                <TableRow key={e._id}>
                  <TableCell className="tabular text-xs text-muted-foreground">{when(e.createdAt)}</TableCell>
                  <TableCell>
                    {e.actor ? (
                      <button type="button" className="text-left hover:text-primary" onClick={() => { setActor(e.actor); setPage(1); }}>
                        <div className="font-medium">{e.actor.name}</div>
                        <div className="text-xs text-muted-foreground">{e.actorRole === "SUPER_ADMIN" ? "Super admin" : "Admin"}</div>
                      </button>
                    ) : (
                      <span className="text-muted-foreground">Deleted user</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className={METHOD_TONE[e.method]}>
                        {e.method === "GET" ? "VIEW" : e.method}
                      </Badge>
                      <span className="first-letter:uppercase">{e.action}</span>
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">{e.path.replace("/api/v1", "")}</div>
                  </TableCell>
                  <TableCell className="hidden max-w-80 truncate text-xs text-muted-foreground lg:table-cell" title={summary(e.details)}>
                    {summary(e.details) || "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {(data.meta?.totalPage ?? 1) > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-2 text-sm text-muted-foreground">
              <span>
                Page {page} of {data.meta?.totalPage} · {data.meta?.total} entries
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
    </>
  );
}
