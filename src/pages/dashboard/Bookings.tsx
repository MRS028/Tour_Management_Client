import { useMemo, useState } from "react";
import { CalendarCheck, CircleDollarSign, Clock, Download, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DataTable } from "@/components/data-table/data-table";
import { bookingColumns } from "@/components/dashboard/bookings/booking-columns";
import { BookingDetailsSheet } from "@/components/dashboard/bookings/booking-details-sheet";
import { BOOKING_STATUSES, PAYMENT_STATUSES, bookings as initialBookings, type Booking, type BookingStatus } from "@/data/bookings";
import { formatCurrency } from "@/lib/format";

export default function Bookings() {
  const [rows, setRows] = useState(initialBookings);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = rows.find((b) => b.id === selectedId) ?? null;

  const setStatus = (booking: Booking, status: BookingStatus) => {
    setRows((prev) =>
      prev.map((b) =>
        b.id === booking.id
          ? { ...b, status, paymentStatus: status === "Cancelled" && b.paymentStatus === "Paid" ? "Refunded" : status === "Confirmed" ? "Paid" : b.paymentStatus }
          : b,
      ),
    );
    if (status === "Cancelled") toast.error(`Booking ${booking.id} cancelled`, { description: "The customer has been notified." });
    else toast.success(`Booking ${booking.id} confirmed`, { description: `${booking.customer} will receive a confirmation email.` });
  };

  const columns = useMemo(
    () =>
      bookingColumns({
        view: (b) => setSelectedId(b.id),
        setStatus,
        email: (b) => toast.success("Email drafted", { description: `Message to ${b.customerEmail} is ready in your outbox.` }),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const stats = useMemo(() => {
    const count = (s: BookingStatus) => rows.filter((b) => b.status === s).length;
    const revenue = rows.filter((b) => b.paymentStatus === "Paid").reduce((sum, b) => sum + b.amount, 0);
    return { confirmed: count("Confirmed"), pending: count("Pending"), cancelled: count("Cancelled"), revenue };
  }, [rows]);

  return (
    <>
      <PageHeader
        title="Bookings"
        description="Track reservations, payments and traveler details."
        actions={
          <Button variant="outline" className="bg-card" onClick={() => toast.success("Export started", { description: `${rows.length} bookings exported to CSV.` })}>
            <Download /> Export CSV
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Confirmed" value={String(stats.confirmed)} icon={CalendarCheck} change={8.2} />
        <StatCard label="Pending" value={String(stats.pending)} icon={Clock} change={-2.4} lowerIsBetter />
        <StatCard label="Cancelled" value={String(stats.cancelled)} icon={XCircle} change={-11.6} lowerIsBetter />
        <StatCard label="Collected revenue" value={formatCurrency(stats.revenue)} icon={CircleDollarSign} change={14.3} />
      </div>

      <DataTable
        columns={columns}
        data={rows}
        searchPlaceholder="Search ID, customer or tour"
        searchKeys={["id", "customer", "customerEmail", "tour", "destination"]}
        filters={[
          { columnId: "status", title: "Status", options: BOOKING_STATUSES },
          { columnId: "paymentStatus", title: "Payment", options: PAYMENT_STATUSES },
        ]}
        initialSorting={[{ id: "id", desc: true }]}
        initialVisibility={{ travelers: false }}
        onRowClick={(b) => setSelectedId(b.id)}
        bulkActions={(selectedRows, clear) => (
          <>
            <Button
              size="sm"
              variant="outline"
              className="bg-card"
              onClick={() => {
                toast.success(`Reminder sent to ${selectedRows.length} customer(s)`);
                clear();
              }}
            >
              Send reminder
            </Button>
            <Button
              size="sm"
              onClick={() => {
                const ids = new Set(selectedRows.filter((r) => r.original.status === "Pending").map((r) => r.original.id));
                setRows((prev) => prev.map((b) => (ids.has(b.id) ? { ...b, status: "Confirmed", paymentStatus: "Paid" } : b)));
                toast.success(`${ids.size} pending booking(s) confirmed`);
                clear();
              }}
            >
              Confirm pending
            </Button>
          </>
        )}
      />

      <BookingDetailsSheet booking={selected} onOpenChange={(open) => !open && setSelectedId(null)} onSetStatus={setStatus} />
    </>
  );
}
