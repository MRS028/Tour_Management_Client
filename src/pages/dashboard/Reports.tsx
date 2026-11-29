import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Banknote, Download, Percent, Repeat, TicketPercent, Users, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartTooltipRow } from "@/components/dashboard/chart-tooltip-row";
import { QueryError } from "@/components/public/query-state";
import { api } from "@/lib/api";
import { formatBDT, formatCompactCurrency } from "@/lib/format";

interface Report {
  range: { months: number; from: string };
  summary: { revenue: number; bookings: number; paidBookings: number; averageBooking: number; cancellationRate: number; travelers: number; customers: number; repeatRate: number; discounts: number };
  monthly: { month: string; year: number; bookings: number; revenue: number; cancelled: number }[];
  byDivision: { name: string; revenue: number; bookings: number }[];
  byType: { name: string; revenue: number; bookings: number }[];
  topTours: { _id: string; title?: string; slug?: string; bookings: number; travelers: number; revenue: number }[];
  paymentMethods: { method: string; payments: number; amount: number }[];
  coupons: { code: string; uses: number; discount: number; revenue: number }[];
}

const RANGES = ["3", "6", "12"] as const;
const chartConfig = { revenue: { label: "Revenue", color: "var(--chart-1)" } } satisfies ChartConfig;
const METHOD_LABEL: Record<string, string> = { BKASH: "bKash", NAGAD: "Nagad", ROCKET: "Rocket", VISA: "Visa", MASTER: "Mastercard", AMEX: "Amex", Other: "Other" };

/** Ranked single-hue bars with the value written beside each one (no legend needed). */
function RankedBars({ rows, total }: { rows: { label: string; value: number; sub: string }[]; total: number }) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-muted-foreground">No paid bookings in this period.</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">{r.label}</span>
            <span className="tabular text-muted-foreground">
              <span className="font-medium text-foreground">{formatBDT(r.value)}</span> · {total ? Math.round((r.value / total) * 100) : 0}% · {r.sub}
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Downloads the current report as CSV (opens in Excel / Google Sheets). */
const exportCsv = (r: Report) => {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows: unknown[][] = [
    ["TourPro report", `last ${r.range.months} months`, `from ${r.range.from.slice(0, 10)}`],
    [],
    ["Summary"],
    ["Revenue (BDT)", r.summary.revenue],
    ["Bookings", r.summary.bookings],
    ["Paid bookings", r.summary.paidBookings],
    ["Average paid booking (BDT)", r.summary.averageBooking],
    ["Cancellation rate (%)", r.summary.cancellationRate],
    ["Travelers", r.summary.travelers],
    ["Customers", r.summary.customers],
    ["Repeat customers (%)", r.summary.repeatRate],
    ["Promo discounts (BDT)", r.summary.discounts],
    [],
    ["Month", "Year", "Bookings", "Cancelled", "Revenue (BDT)"],
    ...r.monthly.map((m) => [m.month, m.year, m.bookings, m.cancelled, m.revenue]),
    [],
    ["Division", "Paid bookings", "Revenue (BDT)"],
    ...r.byDivision.map((d) => [d.name, d.bookings, d.revenue]),
    [],
    ["Trip type", "Paid bookings", "Revenue (BDT)"],
    ...r.byType.map((d) => [d.name, d.bookings, d.revenue]),
    [],
    ["Tour", "Bookings", "Travelers", "Revenue (BDT)"],
    ...r.topTours.map((t) => [t.title, t.bookings, t.travelers, t.revenue]),
    [],
    ["Payment method", "Payments", "Amount (BDT)"],
    ...r.paymentMethods.map((p) => [METHOD_LABEL[p.method] ?? p.method, p.payments, p.amount]),
    [],
    ["Promo code", "Uses", "Discount (BDT)", "Revenue (BDT)"],
    ...r.coupons.map((c) => [c.code, c.uses, c.discount, c.revenue]),
  ];
  const csv = "﻿" + rows.map((row) => row.map(esc).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `tourpro-report-${r.range.months}m-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

export default function Reports() {
  const [months, setMonths] = useState<(typeof RANGES)[number]>("12");
  const { data: r, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["reports", months],
    queryFn: async () => (await api<Report>("/stats/reports", { params: { months } })).data,
  });
  const s = r?.summary;

  return (
    <>
      <PageHeader
        title="Reports"
        description="Bookings, revenue and promo codes from your own data. Revenue counts paid bookings only."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup type="single" variant="outline" size="sm" value={months} onValueChange={(v) => v && setMonths(v as typeof months)}>
              {RANGES.map((m) => (
                <ToggleGroupItem key={m} value={m} className="px-2.5 sm:px-3" aria-label={`Last ${m} months`}>
                  {m}
                  <span className="sm:hidden"> mo</span>
                  <span className="hidden sm:inline"> months</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <Button variant="outline" size="sm" disabled={!r} onClick={() => r && exportCsv(r)}>
              <Download /> CSV
            </Button>
          </div>
        }
      />

      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading || !r || !s ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Revenue" value={formatBDT(s.revenue)} icon={Banknote} />
            <StatCard label="Average paid booking" value={formatBDT(s.averageBooking)} icon={Percent} />
            <StatCard label="Travelers booked" value={String(s.travelers)} icon={Users} />
            <StatCard label="Cancelled or failed" value={`${s.cancellationRate}%`} icon={XCircle} />
            <StatCard label="Customers who booked again" value={`${s.repeatRate}%`} icon={Repeat} />
            <StatCard label="Promo discounts given" value={formatBDT(s.discounts)} icon={TicketPercent} />
          </div>

          <Card className="rounded-xl shadow-none">
            <CardHeader>
              <CardTitle>Revenue by month</CardTitle>
              <CardDescription>
                {s.paidBookings} paid of {s.bookings} bookings made in the last {r.range.months} months. Hover a month for bookings and cancellations.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-2 sm:px-6">
              <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
                <BarChart data={r.monthly} margin={{ left: 4, right: 8, top: 8 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis tickLine={false} axisLine={false} width={56} tickFormatter={(v) => formatCompactCurrency(v)} />
                  <ChartTooltip
                    cursor={{ fill: "var(--muted)", opacity: 0.6 }}
                    content={
                      <ChartTooltipContent
                        labelFormatter={(_, p) => (p?.[0] ? `${p[0].payload.month} ${p[0].payload.year}` : "")}
                        formatter={(value, _name, item) => (
                          <div className="w-full space-y-1">
                            <ChartTooltipRow color={item.color} label="Revenue" value={formatBDT(Number(value))} />
                            <ChartTooltipRow label="Bookings" value={item.payload.bookings} />
                            <ChartTooltipRow label="Cancelled / failed" value={item.payload.cancelled} />
                          </div>
                        )}
                      />
                    }
                  />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="rounded-xl shadow-none">
              <CardHeader>
                <CardTitle>By division</CardTitle>
                <CardDescription>Share of revenue, and paid bookings.</CardDescription>
              </CardHeader>
              <CardContent>
                <RankedBars total={s.revenue} rows={r.byDivision.map((d) => ({ label: d.name, value: d.revenue, sub: `${d.bookings} paid` }))} />
              </CardContent>
            </Card>
            <Card className="rounded-xl shadow-none">
              <CardHeader>
                <CardTitle>By kind of trip</CardTitle>
                <CardDescription>Share of revenue, and paid bookings.</CardDescription>
              </CardHeader>
              <CardContent>
                <RankedBars total={s.revenue} rows={r.byType.map((d) => ({ label: d.name, value: d.revenue, sub: `${d.bookings} paid` }))} />
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
            <Card className="gap-0 overflow-hidden rounded-xl shadow-none">
              <CardHeader className="pb-4">
                <CardTitle>Best-selling tours</CardTitle>
              </CardHeader>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Tour</TableHead>
                    <TableHead className="text-right">Bookings</TableHead>
                    <TableHead className="hidden text-right sm:table-cell">Travelers</TableHead>
                    <TableHead className="pr-6 text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {r.topTours.length ? (
                    r.topTours.map((t) => (
                      <TableRow key={t._id}>
                        <TableCell className="min-w-40 pl-6 font-medium whitespace-normal">{t.slug ? <Link to={`/tours/${t.slug}`} target="_blank" className="hover:text-primary">{t.title}</Link> : t.title ?? "Deleted tour"}</TableCell>
                        <TableCell className="tabular text-right">{t.bookings}</TableCell>
                        <TableCell className="tabular hidden text-right sm:table-cell">{t.travelers}</TableCell>
                        <TableCell className="tabular pr-6 text-right">{formatBDT(t.revenue)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">No bookings in this period.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>

            <div className="space-y-6">
              <Card className="rounded-xl shadow-none">
                <CardHeader>
                  <CardTitle>Payment methods</CardTitle>
                </CardHeader>
                <CardContent>
                  <RankedBars total={s.revenue} rows={r.paymentMethods.map((p) => ({ label: METHOD_LABEL[p.method] ?? p.method, value: p.amount, sub: `${p.payments} payments` }))} />
                </CardContent>
              </Card>
              <Card className="rounded-xl shadow-none">
                <CardHeader>
                  <CardTitle>Promo codes</CardTitle>
                  <CardDescription>Paid bookings that used a code.</CardDescription>
                </CardHeader>
                <CardContent>
                  {r.coupons.length ? (
                    <ul className="divide-y text-sm">
                      {r.coupons.map((c) => (
                        <li key={c.code} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                          <span className="font-mono font-semibold">{c.code}</span>
                          <span className="tabular text-muted-foreground sm:text-right">
                            {c.uses} uses · <span className="text-foreground">{formatBDT(c.discount)}</span> off · {formatBDT(c.revenue)} paid
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No promo codes used in this period. <Link to="/admin/offers" className="text-primary hover:underline">Create an offer</Link></p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
