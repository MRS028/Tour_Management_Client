import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Eye, Flag, MoreHorizontal, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { inArrayFilter } from "@/components/data-table/filters";
import { selectColumn } from "@/components/data-table/select-column";
import { PersonCell } from "@/components/dashboard/person-cell";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/dashboard/booking-status";
import type { Booking, BookingStatus, User } from "@/types/api";
import { formatBDT, formatDate } from "@/lib/format";

/** Flattened row so search, sort and facets work on plain fields. */
export interface BookingRow {
  id: string;
  ref: string;
  customer: string;
  customerEmail: string;
  customerAvatar?: string;
  tour: string;
  travelDate?: string;
  guests: number;
  amount: number;
  paymentStatus: string;
  status: BookingStatus;
  createdAt: string;
  raw: Booking;
}

export const toBookingRow = (b: Booking): BookingRow => {
  const u = (typeof b.user === "object" ? b.user : null) as Pick<User, "name" | "email" | "picture"> | null;
  return {
    id: b._id,
    ref: `BK-${b._id.slice(-6).toUpperCase()}`,
    customer: u?.name ?? "Deleted user",
    customerEmail: u?.email ?? "",
    customerAvatar: u?.picture,
    tour: b.tour?.title ?? "Deleted tour",
    travelDate: b.tour?.startDate,
    guests: b.guestCount,
    amount: b.payment?.amount ?? 0,
    paymentStatus: b.payment?.status ?? "none",
    status: b.status,
    createdAt: b.createdAt,
    raw: b,
  };
};

export interface BookingRowActions {
  view: (b: BookingRow) => void;
  setStatus: (b: BookingRow, status: BookingStatus) => void;
}

/** Which admin status changes make sense from each status. */
export const NEXT_STATUSES: Record<BookingStatus, BookingStatus[]> = {
  pending: ["confirmed", "cancelled"],
  failed: ["cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const STATUS_ACTION: Record<BookingStatus, { label: string; icon: typeof CheckCircle2 }> = {
  confirmed: { label: "Mark confirmed", icon: CheckCircle2 },
  completed: { label: "Mark completed", icon: Flag },
  cancelled: { label: "Cancel booking", icon: XCircle },
  pending: { label: "Mark pending", icon: CheckCircle2 },
  failed: { label: "Mark failed", icon: XCircle },
};

export function bookingColumns(actions: BookingRowActions): ColumnDef<BookingRow>[] {
  return [
    selectColumn<BookingRow>(),
    {
      accessorKey: "ref",
      meta: { label: "Booking" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Booking" />,
      cell: ({ row }) => <span className="font-mono text-xs font-medium">{row.original.ref}</span>,
    },
    {
      accessorKey: "customer",
      meta: { label: "Customer" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
      cell: ({ row }) => <PersonCell name={row.original.customer} subtitle={row.original.customerEmail} avatar={row.original.customerAvatar} className="min-w-44" />,
    },
    {
      accessorKey: "tour",
      meta: { label: "Tour" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Tour" />,
      cell: ({ row }) => <div className="max-w-56 min-w-36 truncate font-medium">{row.original.tour}</div>,
    },
    {
      accessorKey: "travelDate",
      meta: { label: "Travel date" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Travel date" />,
      cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{row.original.travelDate ? formatDate(row.original.travelDate) : "—"}</span>,
    },
    {
      accessorKey: "guests",
      meta: { label: "Travelers" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Travelers" />,
      cell: ({ row }) => <span className="tabular">{row.original.guests}</span>,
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
      meta: { label: "Status" },
      header: "Status",
      cell: ({ row }) => <BookingStatusBadge status={row.original.status} />,
      filterFn: inArrayFilter as never,
    },
    {
      accessorKey: "createdAt",
      meta: { label: "Booked" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Booked" />,
      cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(row.original.createdAt)}</span>,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const b = row.original;
        const next = NEXT_STATUSES[b.status];
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Booking actions">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-xl">
                <DropdownMenuLabel className="text-xs text-muted-foreground">{b.ref}</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => actions.view(b)}>
                  <Eye /> View details
                </DropdownMenuItem>
                {next.length > 0 && <DropdownMenuSeparator />}
                {next.map((s) => {
                  const a = STATUS_ACTION[s];
                  return (
                    <DropdownMenuItem key={s} variant={s === "cancelled" ? "destructive" : "default"} onClick={() => actions.setStatus(b, s)}>
                      <a.icon /> {a.label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
