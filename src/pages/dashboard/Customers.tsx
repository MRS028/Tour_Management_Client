import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { Ban, Crown, Eye, Mail, MoreHorizontal, UserCheck, UserPlus, Users, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { PersonCell } from "@/components/dashboard/person-cell";
import { Rating } from "@/components/dashboard/rating";
import { DataTable } from "@/components/data-table/data-table";
import { inArrayFilter } from "@/components/data-table/filters";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { selectColumn } from "@/components/data-table/select-column";
import { customers as initialCustomers, type AccountStatus, type Customer } from "@/data/people";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const tierStyle: Record<Customer["tier"], string> = {
  Platinum: "text-brand-accent",
  Gold: "text-warning",
  Standard: "text-muted-foreground",
};

export default function Customers() {
  const navigate = useNavigate();
  const [rows, setRows] = useState(initialCustomers);

  const setStatus = (id: string, status: AccountStatus) => {
    setRows((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    toast.success(status === "Blocked" ? "Customer blocked" : "Customer reactivated");
  };

  const columns = useMemo<ColumnDef<Customer>[]>(
    () => [
      selectColumn<Customer>(),
      {
        accessorKey: "name",
        meta: { label: "Customer" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
        cell: ({ row }) => <PersonCell name={row.original.name} subtitle={row.original.email} avatar={row.original.avatar} className="min-w-48" />,
      },
      {
        accessorKey: "phone",
        meta: { label: "Phone" },
        header: "Phone",
        cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{row.original.phone}</span>,
      },
      {
        accessorKey: "country",
        meta: { label: "Country" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Country" />,
        cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{row.original.country}</span>,
      },
      {
        accessorKey: "bookings",
        meta: { label: "Bookings" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Bookings" />,
        cell: ({ row }) => <span className="tabular">{row.original.bookings}</span>,
      },
      {
        accessorKey: "totalSpent",
        meta: { label: "Total spent" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Total spent" />,
        cell: ({ row }) => <span className="tabular font-medium">{formatCurrency(row.original.totalSpent)}</span>,
      },
      {
        accessorKey: "rating",
        meta: { label: "Rating" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Rating" />,
        cell: ({ row }) => <Rating value={row.original.rating} />,
      },
      {
        accessorKey: "tier",
        meta: { label: "Tier" },
        header: "Tier",
        cell: ({ row }) => (
          <span className={cn("flex items-center gap-1 text-sm font-medium", tierStyle[row.original.tier])}>
            {row.original.tier !== "Standard" && <Crown className="size-3.5" />}
            {row.original.tier}
          </span>
        ),
        filterFn: inArrayFilter as never,
      },
      {
        accessorKey: "status",
        meta: { label: "Status" },
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
        filterFn: inArrayFilter as never,
      },
      {
        accessorKey: "joined",
        meta: { label: "Joined" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Joined" />,
        cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(row.original.joined)}</span>,
      },
      {
        id: "actions",
        enableHiding: false,
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label="Customer actions">
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44 rounded-xl">
                  <DropdownMenuItem onClick={() => navigate(c.id)}>
                    <Eye /> View profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => toast.success("Email drafted", { description: c.email })}>
                    <Mail /> Send email
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {c.status === "Blocked" ? (
                    <DropdownMenuItem onClick={() => setStatus(c.id, "Active")}>
                      <UserCheck /> Reactivate
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem variant="destructive" onClick={() => setStatus(c.id, "Blocked")}>
                      <Ban /> Block customer
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [navigate],
  );

  const active = rows.filter((c) => c.status === "Active").length;
  const lifetime = rows.reduce((s, c) => s + c.totalSpent, 0);

  return (
    <>
      <PageHeader
        title="Customers"
        description="Everyone who has booked or signed up with your agency."
        actions={
          <Button onClick={() => toast.info("Invite sent", { description: "New customers can sign up from the link in their email." })}>
            <UserPlus /> Invite customer
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total customers" value={String(rows.length)} icon={Users} change={10.3} />
        <StatCard label="Active accounts" value={String(active)} icon={UserCheck} change={6.1} />
        <StatCard label="Lifetime value" value={formatCurrency(lifetime)} icon={Wallet} change={12.8} />
        <StatCard label="Avg. per customer" value={formatCurrency(lifetime / rows.length)} icon={Crown} change={2.2} />
      </div>

      <DataTable
        columns={columns}
        data={rows}
        searchPlaceholder="Search name, email or country"
        searchKeys={["name", "email", "country", "phone", "id"]}
        filters={[
          { columnId: "status", title: "Status", options: ["Active", "Inactive", "Blocked"] },
          { columnId: "tier", title: "Tier", options: ["Platinum", "Gold", "Standard"] },
        ]}
        initialSorting={[{ id: "totalSpent", desc: true }]}
        initialVisibility={{ phone: false, joined: false }}
        onRowClick={(c) => navigate(c.id)}
      />
    </>
  );
}
