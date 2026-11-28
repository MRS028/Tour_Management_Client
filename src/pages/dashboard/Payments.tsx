import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowDownLeft, CircleDollarSign, Clock, Download, FileText, MoreHorizontal, RotateCcw, Wallet } from "lucide-react";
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
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { PaymentMethodsChart } from "@/components/dashboard/payments/payment-methods-chart";
import { DataTable } from "@/components/data-table/data-table";
import { inArrayFilter } from "@/components/data-table/filters";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { PAYMENT_METHODS, PAYMENT_STATUSES, bookings, type Booking } from "@/data/bookings";
import { formatCurrency, formatDate } from "@/lib/format";

/** A transaction is a booking's payment, with a gateway reference and fee. */
type Transaction = Booking & { txnId: string; fee: number };

const FEE_RATE = 0.029;

export default function Payments() {
  const [rows, setRows] = useState<Transaction[]>(() =>
    bookings.map((b) => ({ ...b, txnId: `TXN${b.id.slice(3)}${b.bookedAt.replaceAll("-", "").slice(2)}`, fee: Math.round(b.amount * FEE_RATE) })),
  );
  const [refunding, setRefunding] = useState<Transaction | null>(null);

  const columns = useMemo<ColumnDef<Transaction>[]>(
    () => [
      {
        accessorKey: "txnId",
        meta: { label: "Transaction" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Transaction" />,
        cell: ({ row }) => (
          <div>
            <div className="font-mono text-xs font-medium">{row.original.txnId}</div>
            <div className="text-xs text-muted-foreground">{row.original.id}</div>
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
        accessorKey: "bookedAt",
        meta: { label: "Date" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Date" />,
        cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(row.original.bookedAt)}</span>,
      },
      {
        accessorKey: "paymentMethod",
        meta: { label: "Method" },
        header: "Method",
        cell: ({ row }) => <span className="whitespace-nowrap">{row.original.paymentMethod}</span>,
        filterFn: inArrayFilter as never,
      },
      {
        accessorKey: "amount",
        meta: { label: "Amount" },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Amount" />,
        cell: ({ row }) => <span className="tabular font-medium">{formatCurrency(row.original.amount)}</span>,
      },
      {
        accessorKey: "fee",
        meta: { label: "Fee" },
        header: "Fee",
        cell: ({ row }) => <span className="tabular text-muted-foreground">−{formatCurrency(row.original.fee)}</span>,
      },
      {
        accessorKey: "paymentStatus",
        meta: { label: "Status" },
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} />,
        filterFn: inArrayFilter as never,
      },
      {
        id: "actions",
        enableHiding: false,
        cell: ({ row }) => {
          const t = row.original;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Transaction actions">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 rounded-xl">
                <DropdownMenuItem onClick={() => toast.success("Invoice downloaded", { description: `invoice-${t.txnId}.pdf` })}>
                  <FileText /> Download invoice
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" disabled={t.paymentStatus !== "Paid"} onClick={() => setRefunding(t)}>
                  <RotateCcw /> Issue refund
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [],
  );

  const sum = (pred: (t: Transaction) => boolean) => rows.filter(pred).reduce((s, t) => s + t.amount, 0);
  const gross = sum((t) => t.paymentStatus === "Paid");
  const fees = rows.filter((t) => t.paymentStatus === "Paid").reduce((s, t) => s + t.fee, 0);
  const pending = sum((t) => t.paymentStatus === "Pending");
  const refunded = sum((t) => t.paymentStatus === "Refunded");

  return (
    <>
      <PageHeader
        title="Payments & Transactions"
        description="Collected payments, gateway fees, refunds and invoices."
        actions={
          <Button variant="outline" className="bg-card" onClick={() => toast.success("Statement exported", { description: "November 2026 statement (CSV)" })}>
            <Download /> Monthly statement
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Gross volume" value={formatCurrency(gross)} icon={CircleDollarSign} change={14.3} />
        <StatCard label="Net after fees" value={formatCurrency(gross - fees)} icon={Wallet} change={13.9} comparison={`${formatCurrency(fees)} in fees`} />
        <StatCard label="Pending" value={formatCurrency(pending)} icon={Clock} change={-4.1} lowerIsBetter />
        <StatCard label="Refunded" value={formatCurrency(refunded)} icon={ArrowDownLeft} change={-8.7} lowerIsBetter />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <DataTable
            columns={columns}
            data={rows}
            searchPlaceholder="Search transaction, booking or customer"
            searchKeys={["txnId", "id", "customer", "tour"]}
            filters={[
              { columnId: "paymentStatus", title: "Status", options: PAYMENT_STATUSES },
              { columnId: "paymentMethod", title: "Method", options: PAYMENT_METHODS },
            ]}
            initialSorting={[{ id: "bookedAt", desc: true }]}
            initialVisibility={{ fee: false }}
          />
        </div>
        <div>
          <PaymentMethodsChart payments={rows} />
        </div>
      </div>

      <ConfirmDialog
        open={!!refunding}
        onOpenChange={(open) => !open && setRefunding(null)}
        title="Issue a full refund?"
        description={`${formatCurrency(refunding?.amount ?? 0)} will be returned to ${refunding?.customer} via ${refunding?.paymentMethod}. The booking will be cancelled.`}
        confirmLabel="Refund"
        onConfirm={() => {
          if (!refunding) return;
          setRows((prev) => prev.map((t) => (t.txnId === refunding.txnId ? { ...t, paymentStatus: "Refunded", status: "Cancelled" } : t)));
          toast.success("Refund issued", { description: `${formatCurrency(refunding.amount)} to ${refunding.customer}` });
          setRefunding(null);
        }}
      />
    </>
  );
}
