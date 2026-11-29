import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowDownLeft, CircleDollarSign, Clock, Wallet } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { PersonCell } from "@/components/dashboard/person-cell";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/dashboard/booking-status";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { inArrayFilter } from "@/components/data-table/filters";
import { QueryError } from "@/components/public/query-state";
import { toBookingRow, type BookingRow } from "@/components/dashboard/bookings/booking-columns";
import { useAllBookings } from "@/api/bookings";
import { useStats } from "@/api/users";
import { formatBDT, formatDate } from "@/lib/format";

interface TxnRow extends BookingRow {
  txnId: string;
  paidAt: string;
}

const columns: ColumnDef<TxnRow>[] = [
  {
    accessorKey: "txnId",
    meta: { label: "Transaction" },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Transaction" />,
    cell: ({ row }) => (
      <div>
        <div className="font-mono text-xs font-medium">{row.original.txnId}</div>
        <div className="text-xs text-muted-foreground">{row.original.ref}</div>
      </div>
    ),
  },
  {
    accessorKey: "customer",
    meta: { label: "Customer" },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
    cell: ({ row }) => <PersonCell name={row.original.customer} subtitle={row.original.tour} avatar={row.original.customerAvatar} className="min-w-52" />,
  },
  {
    accessorKey: "paidAt",
    meta: { label: "Updated" },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Updated" />,
    cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(row.original.paidAt)}</span>,
  },
  {
    accessorKey: "amount",
    meta: { label: "Amount" },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Amount" />,
    cell: ({ row }) => <span className="tabular font-medium">{formatBDT(row.original.amount)}</span>,
  },
  {
    accessorKey: "paymentStatus",
    meta: { label: "Payment" },
    header: "Payment",
    cell: ({ row }) => <PaymentStatusBadge status={row.original.raw.payment?.status} />,
    filterFn: inArrayFilter as never,
  },
  {
    accessorKey: "status",
    meta: { label: "Booking" },
    header: "Booking",
    cell: ({ row }) => <BookingStatusBadge status={row.original.status} />,
    filterFn: inArrayFilter as never,
  },
];

export default function Payments() {
  const { data, isLoading, isError, error, refetch } = useAllBookings({ limit: 1000, sort: "-createdAt" });
  const { data: stats } = useStats();

  const rows = useMemo<TxnRow[]>(
    () =>
      (data?.data ?? [])
        .filter((b) => b.payment)
        .map((b) => ({ ...toBookingRow(b), txnId: b.payment!.transactionId, paidAt: b.payment!.updatedAt ?? b.updatedAt })),
    [data],
  );

  const sum = (status: string) => rows.filter((r) => r.paymentStatus === status).reduce((s, r) => s + r.amount, 0);
  const paymentOptions = [...new Set(rows.map((r) => r.paymentStatus))];
  const bookingOptions = [...new Set(rows.map((r) => r.status))];

  return (
    <>
      <PageHeader title="Payments & Transactions" description="SSLCommerz payments for every booking, updated by the payment callbacks." />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
        ) : (
          <>
            <StatCard label="Collected" value={formatBDT(sum("paid"))} icon={CircleDollarSign} change={stats?.revenue.growth} comparison={`${formatBDT(stats?.revenue.thisMonth ?? 0)} this month`} />
            <StatCard label="Awaiting payment" value={formatBDT(sum("pending"))} icon={Clock} comparison={`${rows.filter((r) => r.paymentStatus === "pending").length} bookings`} />
            <StatCard label="Failed" value={formatBDT(sum("failed"))} icon={ArrowDownLeft} comparison={`${rows.filter((r) => r.paymentStatus === "failed").length} attempts`} />
            <StatCard label="Cancelled" value={formatBDT(sum("cancelled"))} icon={Wallet} comparison={`${rows.filter((r) => r.paymentStatus === "cancelled").length} bookings`} />
          </>
        )}
      </div>

      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-96 rounded-xl" />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          searchPlaceholder="Search transaction, booking, customer or tour"
          searchKeys={["txnId", "ref", "customer", "customerEmail", "tour"]}
          filters={[
            { columnId: "paymentStatus", title: "Payment", options: paymentOptions },
            { columnId: "status", title: "Booking", options: bookingOptions },
          ]}
          initialSorting={[{ id: "paidAt", desc: true }]}
        />
      )}
    </>
  );
}
