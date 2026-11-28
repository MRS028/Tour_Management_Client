import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Eye, Mail, MoreHorizontal, XCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { inArrayFilter } from "@/components/data-table/data-table";
import { selectColumn } from "@/components/data-table/select-column";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { Booking, BookingStatus } from "@/data/bookings";
import { formatCurrency, formatDate, initials } from "@/lib/format";

export interface BookingRowActions {
  view: (b: Booking) => void;
  setStatus: (b: Booking, status: BookingStatus) => void;
  email: (b: Booking) => void;
}

export function bookingColumns(actions: BookingRowActions): ColumnDef<Booking>[] {
  return [
    selectColumn<Booking>(),
    {
      accessorKey: "id",
      meta: { label: "Booking ID" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Booking ID" />,
      cell: ({ row }) => <span className="font-mono text-xs font-medium">{row.original.id}</span>,
    },
    {
      accessorKey: "customer",
      meta: { label: "Customer" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
      cell: ({ row }) => (
        <div className="flex min-w-44 items-center gap-2.5">
          <Avatar className="size-8">
            <AvatarImage src={row.original.customerAvatar} alt="" />
            <AvatarFallback>{initials(row.original.customer)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="truncate font-medium">{row.original.customer}</div>
            <div className="truncate text-xs text-muted-foreground">{row.original.customerEmail}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "tour",
      meta: { label: "Tour" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Tour" />,
      cell: ({ row }) => (
        <div className="min-w-40">
          <div className="max-w-56 truncate font-medium">{row.original.tour}</div>
          <div className="text-xs text-muted-foreground">{row.original.destination}</div>
        </div>
      ),
    },
    {
      accessorKey: "travelDate",
      meta: { label: "Travel date" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Travel date" />,
      cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(row.original.travelDate)}</span>,
    },
    {
      accessorKey: "travelers",
      meta: { label: "Travelers" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Travelers" />,
      cell: ({ row }) => <span className="tabular">{row.original.travelers}</span>,
    },
    {
      accessorKey: "amount",
      meta: { label: "Amount" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Amount" />,
      cell: ({ row }) => <span className="tabular font-medium">{formatCurrency(row.original.amount)}</span>,
    },
    {
      accessorKey: "paymentStatus",
      meta: { label: "Payment" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Payment" />,
      cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} />,
      filterFn: inArrayFilter as never,
    },
    {
      accessorKey: "status",
      meta: { label: "Status" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
      filterFn: inArrayFilter as never,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const b = row.original;
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Booking actions">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-xl">
                <DropdownMenuLabel className="text-xs text-muted-foreground">{b.id}</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => actions.view(b)}>
                  <Eye /> View details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.email(b)}>
                  <Mail /> Email customer
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled={b.status === "Confirmed" || b.status === "Completed"} onClick={() => actions.setStatus(b, "Confirmed")}>
                  <CheckCircle2 /> Mark as confirmed
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" disabled={b.status === "Cancelled" || b.status === "Completed"} onClick={() => actions.setStatus(b, "Cancelled")}>
                  <XCircle /> Cancel booking
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
