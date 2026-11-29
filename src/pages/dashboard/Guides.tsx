import { useState } from "react";
import { Link } from "react-router";
import { Mail, MapPin, Phone, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { AccountStatusBadge } from "@/components/dashboard/users/user-badges";
import { QueryError } from "@/components/public/query-state";
import { Pager } from "@/components/pager";
import { useUsers } from "@/api/users";
import { useDebounced } from "@/hooks/useDebounced";
import { initials } from "@/lib/format";

/** Guides are users with the GUIDE role (set from the Users page). */
export default function Guides() {
  const [q, setQ] = useState("");
  const searchTerm = useDebounced(q);
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useUsers({ role: "GUIDE", searchTerm, page, limit: 12, sort: "name" });

  return (
    <>
      <PageHeader
        title="Tour Guides"
        description="Team members with the Guide role."
        actions={
          <Button asChild variant="outline">
            <Link to="/admin/customers">Assign the Guide role in Users</Link>
          </Button>
        }
      />

      <div className="mb-6">
        <SearchInput value={q} onChange={(v) => (setQ(v), setPage(1))} placeholder="Search guides" />
      </div>

      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
        </div>
      ) : data?.meta.total === 0 ? (
        <EmptyState
          icon={UserRound}
          title={searchTerm ? "No guides match your search" : "No guides yet"}
          description="Open Users and change someone's role to Guide — they'll appear here."
          action={
            <Button asChild>
              <Link to="/admin/customers">Go to Users</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data?.data.map((g) => (
            <Card key={g._id} className="gap-0 rounded-xl p-5 shadow-none transition-colors hover:border-primary/30">
              <div className="flex items-start justify-between">
                <Avatar className="size-14">
                  <AvatarImage src={g.picture} alt="" />
                  <AvatarFallback>{initials(g.name)}</AvatarFallback>
                </Avatar>
                <AccountStatusBadge status={g.isActive} />
              </div>
              <Link to={`/admin/customers/${g._id}`} className="mt-4 font-semibold hover:text-primary">{g.name}</Link>
              <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2 truncate"><Mail className="size-3.5 shrink-0" /> {g.email}</div>
                <div className="flex items-center gap-2"><Phone className="size-3.5 shrink-0" /> {g.phone ?? "No phone"}</div>
                <div className="flex items-center gap-2 truncate"><MapPin className="size-3.5 shrink-0" /> {g.address ?? "No address"}</div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Pager className="mt-6" meta={data?.meta} onPage={setPage} />
    </>
  );
}
