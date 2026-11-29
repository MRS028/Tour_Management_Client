import { useMemo, useState } from "react";
import { CalendarCheck, CircleDollarSign, Clock, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DataTable } from "@/components/data-table/data-table";
import { bookingColumns, toBookingRow, type BookingRow } from "@/components/dashboard/bookings/booking-columns";
import { BookingDetailsSheet } from "@/components/dashboard/bookings/booking-details-sheet";
import { QueryError } from "@/components/public/query-state";
import { useAllBookings, useUpdateBookingStatus } from "@/api/bookings";
import { errorMessage } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { BOOKING_STATUSES, type BookingStatus } from "@/types/api";

export default function Bookings() {
  // admin list: load all bookings once; the table searches/sorts/filters on the client
  const { data, isLoading, isError, error, refetch } = useAllBookings({ limit: 1000, sort: "-createdAt" });
  const updateStatus = useUpdateBookingStatus();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rows = useMemo(() => (data?.data ?? []).map(toBookingRow), [data]);
  const selected = rows.find((r) => r.id === selectedId) ?? null;

  const setStatus = async (row: BookingRow, status: BookingStatus) => {
    try {
      await updateStatus.mutateAsync({ id: row.id, status });
      toast.success(`${row.ref} marked ${status}`);
    } catch (e) {
      toast.error("Couldn't update the booking", { description: errorMessage(e) });
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const columns = useMemo(() => bookingColumns({ view: (r) => setSelectedId(r.id), setStatus }), []);

  const count = (s: BookingStatus) => rows.filter((r) => r.status === s).length;
  const collected = rows.filter((r) => r.raw.payment?.status === "paid").reduce((s, r) => s + r.amount, 0);
  const paymentOptions = [...new Set(rows.map((r) => r.paymentStatus))];

  return (
    <>
      <PageHeader title="Bookings" description="Every reservation made on the website, with live payment status." />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
        ) : (
          <>
            <StatCard label="Confirmed" value={String(count("confirmed"))} icon={CalendarCheck} comparison={`${count("completed")} completed`} />
            <StatCard label="Awaiting payment" value={String(count("pending"))} icon={Clock} comparison={`${count("failed")} failed`} />
            <StatCard label="Cancelled" value={String(count("cancelled"))} icon={XCircle} comparison={`of ${rows.length} total`} />
            <StatCard label="Collected" value={formatBDT(collected)} icon={CircleDollarSign} comparison="paid via SSLCommerz" />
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
          searchPlaceholder="Search booking, customer or tour"
          searchKeys={["ref", "customer", "customerEmail", "tour"]}
          filters={[
            { columnId: "status", title: "Status", options: BOOKING_STATUSES },
            { columnId: "paymentStatus", title: "Payment", options: paymentOptions },
          ]}
          initialSorting={[{ id: "createdAt", desc: true }]}
          initialVisibility={{ guests: false }}
          onRowClick={(r) => setSelectedId(r.id)}
        />
      )}

      <BookingDetailsSheet row={selected} onOpenChange={(o) => !o && setSelectedId(null)} onSetStatus={setStatus} />
    </>
  );
}
