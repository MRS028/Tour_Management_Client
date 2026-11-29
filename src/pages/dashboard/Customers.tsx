import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Ban, BadgeCheck, Eye, MoreHorizontal, ShieldCheck, UserCheck, UserCog } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PersonCell } from "@/components/dashboard/person-cell";
import { AccountStatusBadge, RoleBadge, VerifiedBadge } from "@/components/dashboard/users/user-badges";
import { ROLE_LABEL, titleCase } from "@/components/dashboard/users/user-meta";
import { QueryError } from "@/components/public/query-state";
import { Pager } from "@/components/pager";
import { useUpdateUser, useUsers } from "@/api/users";
import { useAuth } from "@/hooks/useAuth";
import { useDebounced } from "@/hooks/useDebounced";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { AccountStatus, Role, User } from "@/types/api";

export default function Customers() {
  const navigate = useNavigate();
  const { user: me } = useAuth();
  const [q, setQ] = useState("");
  const searchTerm = useDebounced(q);
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [searchTerm, role, status]);

  const users = useUsers({ searchTerm, role, isActive: status, sort: "-createdAt", page, limit: 10 });
  const update = useUpdateUser();

  const change = async (u: User, data: Partial<User>, message: string) => {
    try {
      await update.mutateAsync({ id: u._id, data });
      toast.success(message, { description: u.name });
    } catch (e) {
      toast.error("Couldn't update the user", { description: errorMessage(e) });
    }
  };

  const canManage = (u: User) => u._id !== me?._id && (u.role !== "SUPER_ADMIN" || me?.role === "SUPER_ADMIN");
  const assignableRoles: Role[] = me?.role === "SUPER_ADMIN" ? ["USER", "GUIDE", "ADMIN", "SUPER_ADMIN"] : ["USER", "GUIDE", "ADMIN"];

  return (
    <>
      <PageHeader title="Users" description="Travelers, guides and admins registered on your platform." />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search name, email or phone" className="lg:w-80" />
        <div className="flex flex-wrap gap-2 lg:ml-auto">
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger className="w-36 bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-36 bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {(["ACTIVE", "INACTIVE", "BLOCKED"] as AccountStatus[]).map((s) => <SelectItem key={s} value={s}>{titleCase(s)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {users.isError ? (
        <QueryError error={users.error} onRetry={() => users.refetch()} />
      ) : !users.isLoading && users.data?.meta.total === 0 ? (
        <EmptyState title="No users found" description="Try a different search or filter." />
      ) : (
        <Card className={`overflow-hidden rounded-2xl py-0 shadow-none ${users.isFetching && !users.isLoading ? "opacity-70" : ""}`}>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="pl-4">User</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.isLoading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={7} className="pl-4"><Skeleton className="h-9" /></TableCell></TableRow>
                  ))
                : users.data?.data.map((u) => (
                    <TableRow key={u._id} className="cursor-pointer" onClick={() => navigate(u._id)}>
                      <TableCell className="pl-4">
                        <PersonCell name={u.name} subtitle={u.email} avatar={u.picture} className="min-w-52" />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{u.phone ?? "—"}</TableCell>
                      <TableCell><RoleBadge role={u.role} /></TableCell>
                      <TableCell><AccountStatusBadge status={u.isActive} /></TableCell>
                      <TableCell>
                        <VerifiedBadge verified={u.isVerified} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{u.createdAt ? formatDate(u.createdAt) : "—"}</TableCell>
                      <TableCell className="pr-4" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm" aria-label="User actions"><MoreHorizontal /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52 rounded-xl">
                            <DropdownMenuLabel className="truncate text-xs text-muted-foreground">{u.email}</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                              <Link to={u._id}><Eye /> View profile & bookings</Link>
                            </DropdownMenuItem>
                            {canManage(u) && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuSub>
                                  <DropdownMenuSubTrigger><UserCog className="mr-2 size-4 text-muted-foreground" /> Change role</DropdownMenuSubTrigger>
                                  <DropdownMenuSubContent>
                                    <DropdownMenuRadioGroup value={u.role} onValueChange={(r) => change(u, { role: r as Role }, `Role changed to ${ROLE_LABEL[r as Role]}`)}>
                                      {assignableRoles.map((r) => <DropdownMenuRadioItem key={r} value={r}>{ROLE_LABEL[r]}</DropdownMenuRadioItem>)}
                                    </DropdownMenuRadioGroup>
                                  </DropdownMenuSubContent>
                                </DropdownMenuSub>
                                {!u.isVerified && (
                                  <DropdownMenuItem onClick={() => change(u, { isVerified: true }, "Email marked as verified")}>
                                    <BadgeCheck /> Mark email verified
                                  </DropdownMenuItem>
                                )}
                                {u.isActive === "BLOCKED" ? (
                                  <DropdownMenuItem onClick={() => change(u, { isActive: "ACTIVE" }, "User unblocked")}><UserCheck /> Unblock</DropdownMenuItem>
                                ) : (
                                  <DropdownMenuItem variant="destructive" onClick={() => change(u, { isActive: "BLOCKED" }, "User blocked")}><Ban /> Block user</DropdownMenuItem>
                                )}
                              </>
                            )}
                            {!canManage(u) && (
                              <DropdownMenuItem disabled><ShieldCheck /> {u._id === me?._id ? "This is you" : "Protected account"}</DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </Card>
      )}
      <Pager className="mt-4" meta={users.data?.meta} onPage={setPage} />
    </>
  );
}
