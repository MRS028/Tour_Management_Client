import { Link, useParams } from "react-router";
import { ArrowLeft, Calendar, Mail, MapPin, Phone } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/dashboard/empty-state";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/dashboard/booking-status";
import { AccountStatusBadge, RoleBadge, VerifiedBadge } from "@/components/dashboard/users/user-badges";
import { QueryError } from "@/components/public/query-state";
import { useUsers } from "@/api/users";
import { useAllBookings } from "@/api/bookings";
import { formatBDT, formatDate, initials } from "@/lib/format";

/** User profile + their bookings. Uses the list endpoints filtered by id (there is no GET /user/:id). */
export default function CustomerDetail() {
  const { id } = useParams();
  const users = useUsers({ _id: id, limit: 1 });
  const bookings = useAllBookings({ user: id, limit: 200, sort: "-createdAt" });
  const user = users.data?.data[0];

  if (users.isLoading) return <Skeleton className="h-72 rounded-xl" />;
  if (users.isError) return <QueryError error={users.error} onRetry={() => users.refetch()} />;
  if (!user) {
    return (
      <EmptyState
        title="User not found"
        action={
          <Button asChild variant="outline">
            <Link to="/admin/customers">Back to users</Link>
          </Button>
        }
      />
    );
  }

  const list = bookings.data?.data ?? [];
  const paid = list.filter((b) => b.payment?.status === "paid");
  const spent = paid.reduce((s, b) => s + (b.payment?.amount ?? 0), 0);

  return (
    <>
      <Button variant="ghost" size="sm" className="mb-4 -ml-2 text-muted-foreground" asChild>
        <Link to="/admin/customers">
          <ArrowLeft /> All users
        </Link>
      </Button>

      <Card className="mb-6 gap-0 overflow-hidden rounded-xl py-0 shadow-none">
        <div className="h-20 bg-gradient-to-r from-primary/15 via-brand-accent/10 to-transparent" />
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <Avatar className="-mt-10 size-20 border-4 border-card shadow-sm">
            <AvatarImage src={user.picture} alt="" />
            <AvatarFallback className="text-lg">{initials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">{user.name}</h1>
              <RoleBadge role={user.role} />
              <AccountStatusBadge status={user.isActive} />
              <VerifiedBadge verified={user.isVerified} />
            </div>
            <p className="text-sm text-muted-foreground">Joined {user.createdAt ? formatDate(user.createdAt) : "—"}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 border-t">
          {[
            { label: "Bookings", value: list.length },
            { label: "Paid trips", value: paid.length },
            { label: "Total spent", value: formatBDT(spent) },
          ].map((s, i) => (
            <div key={s.label} className={`px-6 py-4 ${i ? "border-l" : ""}`}>
              <div className="text-xs text-muted-foreground">{s.label}</div>
              <div className="tabular mt-1 text-lg font-semibold">{bookings.isLoading ? "…" : s.value}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="rounded-xl shadow-none">
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              { icon: Mail, value: user.email },
              { icon: Phone, value: user.phone ?? "No phone added" },
              { icon: MapPin, value: user.address ?? "No address added" },
              { icon: Calendar, value: `Signed up with ${user.auths?.map((a) => a.provider).join(" & ") || "email"}` },
            ].map((row) => (
              <div key={row.value} className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <row.icon className="size-4" />
                </span>
                <span className="pt-1.5 break-all">{row.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="gap-4 rounded-xl shadow-none lg:col-span-2">
          <CardHeader>
            <CardTitle>Booking history</CardTitle>
            <CardDescription>All bookings made by this user</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {bookings.isLoading ? (
              <Skeleton className="mx-6 h-32" />
            ) : list.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-muted-foreground">No bookings yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Tour</TableHead>
                    <TableHead>Travel date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="pr-6 text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.map((b) => (
                    <TableRow key={b._id}>
                      <TableCell className="max-w-56 truncate pl-6 font-medium">{b.tour?.title ?? "—"}</TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{b.tour?.startDate ? formatDate(b.tour.startDate) : "—"}</TableCell>
                      <TableCell><BookingStatusBadge status={b.status} /></TableCell>
                      <TableCell><PaymentStatusBadge status={b.payment?.status} /></TableCell>
                      <TableCell className="tabular pr-6 text-right font-medium">{formatBDT(b.payment?.amount ?? 0)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
