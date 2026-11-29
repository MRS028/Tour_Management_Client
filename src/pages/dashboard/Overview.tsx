import { Link } from "react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ArrowRight, CalendarCheck, Compass, Plus, Users, Wallet } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartTooltipRow } from "@/components/dashboard/chart-tooltip-row";
import { BookingStatusBadge } from "@/components/dashboard/booking-status";
import { QueryError } from "@/components/public/query-state";
import { NeedsAttention } from "@/components/dashboard/needs-attention";
import { useStats } from "@/api/users";
import { useProfile } from "@/hooks/useProfile";
import { formatBDT, formatCompactCurrency, formatDate, formatNumber, initials } from "@/lib/format";
import type { BookingStatus, User } from "@/types/api";

const revenueConfig = { revenue: { label: "Revenue", color: "var(--chart-1)" } } satisfies ChartConfig;
const bookingsConfig = { bookings: { label: "Bookings", color: "var(--chart-2)" } } satisfies ChartConfig;

const STATUS_ORDER: BookingStatus[] = ["confirmed", "pending", "completed", "cancelled", "failed"];
const STATUS_COLOR: Record<BookingStatus, string> = {
  confirmed: "bg-success",
  pending: "bg-warning",
  completed: "bg-primary",
  cancelled: "bg-muted-foreground/40",
  failed: "bg-destructive",
};

export default function Overview() {
  const profile = useProfile();
  const { data: stats, isLoading, isError, error, refetch } = useStats();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="mb-0"
        title={`Welcome back, ${profile.name.split(" ")[0]}`}
        description="Live numbers from your bookings, payments and catalog."
        actions={
          <Button asChild>
            <Link to="/admin/tours?new=1">
              <Plus /> New tour
            </Link>
          </Button>
        }
      />

      {isError && <QueryError error={error} onRetry={() => refetch()} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading || !stats ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
        ) : (
          <>
            <StatCard label="Total revenue" value={formatBDT(stats.revenue.total)} icon={Wallet} change={stats.revenue.growth} comparison={`${formatBDT(stats.revenue.thisMonth)} this month`} />
            <StatCard label="Bookings" value={formatNumber(stats.bookings.total)} icon={CalendarCheck} change={stats.bookings.growth} comparison={`${stats.bookings.thisMonth} this month`} />
            <StatCard label="Tours" value={formatNumber(stats.tours.total)} icon={Compass} comparison={`${stats.tours.upcoming} upcoming · ${stats.tours.divisions} divisions`} />
            <StatCard label="Users" value={formatNumber(stats.users.total)} icon={Users} change={stats.users.growth} comparison={`${stats.users.verified} verified`} />
          </>
        )}
      </div>

      <NeedsAttention />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="rounded-xl shadow-none xl:col-span-2">
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>Paid bookings, last 12 months</CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            {isLoading || !stats ? (
              <Skeleton className="h-[280px]" />
            ) : (
              <ChartContainer config={revenueConfig} className="aspect-auto h-[280px] w-full">
                <AreaChart data={stats.monthly} margin={{ left: 4, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="fillRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis tickLine={false} axisLine={false} width={56} tickFormatter={(v) => formatCompactCurrency(v)} />
                  <ChartTooltip
                    content={<ChartTooltipContent formatter={(v, _n, item) => <ChartTooltipRow color={item.color} label="Revenue" value={formatBDT(Number(v))} />} />}
                  />
                  <Area dataKey="revenue" type="monotone" stroke="var(--color-revenue)" strokeWidth={2.25} fill="url(#fillRev)" />
                </AreaChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-none">
          <CardHeader>
            <CardTitle>Booking status</CardTitle>
            <CardDescription>All bookings by current status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading || !stats ? (
              <Skeleton className="h-48" />
            ) : (
              <>
                <div className="flex h-3 overflow-hidden rounded-full bg-muted">
                  {STATUS_ORDER.map((s) =>
                    stats.bookings.byStatus[s] ? (
                      <div key={s} className={STATUS_COLOR[s]} style={{ width: `${(stats.bookings.byStatus[s] / Math.max(1, stats.bookings.total)) * 100}%` }} />
                    ) : null,
                  )}
                </div>
                <ul className="space-y-2.5">
                  {STATUS_ORDER.map((s) => (
                    <li key={s} className="flex items-center gap-2 text-sm">
                      <span className={`size-2.5 rounded-full ${STATUS_COLOR[s]}`} />
                      <span className="capitalize text-muted-foreground">{s}</span>
                      <span className="tabular ml-auto font-medium">{stats.bookings.byStatus[s] ?? 0}</span>
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link to="/admin/bookings">
                    Manage bookings <ArrowRight />
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="rounded-xl shadow-none">
          <CardHeader>
            <CardTitle>Bookings per month</CardTitle>
            <CardDescription>New bookings created</CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            {isLoading || !stats ? (
              <Skeleton className="h-[220px]" />
            ) : (
              <ChartContainer config={bookingsConfig} className="aspect-auto h-[220px] w-full">
                <BarChart data={stats.monthly.slice(-6)}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                  <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ChartTooltipContent />} />
                  <Bar dataKey="bookings" fill="var(--color-bookings)" radius={[6, 6, 2, 2]} barSize={26} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-none xl:col-span-2">
          <CardHeader>
            <CardTitle>Top tours</CardTitle>
            <CardDescription>By number of bookings</CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin/tours">
                  All tours <ArrowRight />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading || !stats ? (
              <Skeleton className="h-48" />
            ) : stats.topTours.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">No bookings yet — top tours will appear here.</p>
            ) : (
              stats.topTours.map((t) => (
                <div key={t._id} className="flex items-center gap-3">
                  <img src={t.thumbnail} alt="" className="size-11 shrink-0 rounded-lg bg-muted object-cover" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    {/* phones: name on its own line, numbers below; wider screens: one line */}
                    <div className="flex flex-col gap-0.5 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                      <Link to={`/tours/${t.slug}`} className="truncate font-medium hover:text-primary">{t.title}</Link>
                      <span className="tabular shrink-0 text-xs text-muted-foreground sm:text-sm">
                        {t.bookings} booking{t.bookings !== 1 && "s"} · {formatBDT(t.revenue)}
                      </span>
                    </div>
                    <Progress value={(t.bookings / stats.topTours[0].bookings) * 100} className="h-1.5" />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="gap-4 rounded-xl shadow-none">
        <CardHeader>
          <CardTitle>Recent bookings</CardTitle>
          <CardAction>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/bookings">
                View all <ArrowRight />
              </Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="px-0">
          {isLoading || !stats ? (
            <Skeleton className="mx-6 h-40" />
          ) : stats.recentBookings.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No bookings yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">Customer</TableHead>
                  <TableHead className="hidden md:table-cell">Tour</TableHead>
                  <TableHead className="hidden sm:table-cell">Booked</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-6 text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentBookings.map((b) => {
                  const u = b.user as Pick<User, "name" | "email" | "picture">;
                  return (
                    <TableRow key={b._id}>
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-8">
                            <AvatarImage src={u?.picture} alt="" />
                            <AvatarFallback>{initials(u?.name ?? "?")}</AvatarFallback>
                          </Avatar>
                          <div className="max-w-[8.5rem] min-w-0 sm:max-w-56">
                            <div className="truncate font-medium">{u?.name ?? "Deleted user"}</div>
                            <div className="truncate text-xs text-muted-foreground">{u?.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden max-w-56 truncate md:table-cell">{b.tour?.title ?? "—"}</TableCell>
                      <TableCell className="hidden text-muted-foreground sm:table-cell">{formatDate(b.createdAt)}</TableCell>
                      <TableCell>
                        <BookingStatusBadge status={b.status} />
                      </TableCell>
                      <TableCell className="tabular pr-6 text-right font-medium">{b.payment ? formatBDT(b.payment.amount) : "—"}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
