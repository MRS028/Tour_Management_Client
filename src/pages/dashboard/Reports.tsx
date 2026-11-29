import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { Download, FileSpreadsheet, Percent, Repeat, ShoppingBag, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { StatCard } from "@/components/dashboard/stat-card";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import { ChartTooltipRow } from "@/components/dashboard/chart-tooltip-row";
import { RevenueChart } from "@/components/dashboard/overview/revenue-chart";
import { monthlyPerformance, revenueByCategory, trafficSources } from "@/data/analytics";
import { tours } from "@/data/tours";
import { formatCompactCurrency, formatCurrency, formatNumber } from "@/lib/format";

const categoryConfig = {
  value: { label: "Revenue" },
  luxury: { label: "Luxury", color: "var(--chart-1)" },
  cultural: { label: "Cultural", color: "var(--chart-2)" },
  beach: { label: "Beach", color: "var(--chart-3)" },
  adventure: { label: "Adventure", color: "var(--chart-4)" },
  other: { label: "Other", color: "var(--chart-5)" },
} satisfies ChartConfig;

const bookingsConfig = {
  bookings: { label: "Bookings", color: "var(--chart-1)" },
  cancellations: { label: "Cancellations", color: "var(--chart-5)" },
} satisfies ChartConfig;

const conversionConfig = {
  rate: { label: "Conversion", color: "var(--chart-2)" },
} satisfies ChartConfig;

const conversionTrend = monthlyPerformance.map((m, i) => ({ month: m.month, rate: +(2.6 + Math.sin(i / 2) * 0.4 + i * 0.09).toFixed(2) }));

export default function Reports() {
  const [range, setRange] = useState<DateRange | undefined>({ from: new Date("2026-09-01"), to: new Date("2026-11-29") });
  const topTours = [...tours].filter((t) => t.reviews > 0).sort((a, b) => b.seatsBooked * b.price - a.seatsBooked * a.price).slice(0, 6);
  const maxTourRevenue = topTours[0].seatsBooked * topTours[0].price;
  const maxVisitors = Math.max(...trafficSources.map((s) => s.visitors));

  const exportAs = (format: string) => toast.success(`Report exported as ${format}`, { description: "Check your downloads folder." });

  return (
    <>
      <DemoBanner feature="Detailed reporting" />
      <PageHeader
        title="Reports & Analytics"
        description="Understand revenue, demand and where your customers come from."
        actions={
          <>
            <DateRangePicker value={range} onChange={setRange} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button>
                  <Download /> Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => exportAs("PDF")}>
                  <Download /> PDF report
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportAs("CSV")}>
                  <FileSpreadsheet /> CSV data
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Avg. booking value" value={formatCurrency(4_082)} icon={ShoppingBag} change={6.4} comparison="vs previous period" />
        <StatCard label="Conversion rate" value="3.42%" icon={Percent} change={0.8} comparison="vs previous period" />
        <StatCard label="Repeat customers" value="38.6%" icon={Repeat} change={4.2} comparison="vs previous period" />
        <StatCard label="Cancellation rate" value="3.9%" icon={XCircle} change={-1.3} lowerIsBetter comparison="vs previous period" />
      </div>

      <Tabs defaultValue="revenue">
        <TabsList className="mb-4">
          <TabsTrigger value="revenue" className="px-4">Revenue</TabsTrigger>
          <TabsTrigger value="bookings" className="px-4">Bookings</TabsTrigger>
          <TabsTrigger value="marketing" className="px-4">Marketing</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-4">
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <RevenueChart />
            </div>
            <Card className="rounded-2xl shadow-none">
              <CardHeader>
                <CardTitle>Revenue by category</CardTitle>
                <CardDescription>Current period</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={categoryConfig} className="aspect-auto h-[290px] w-full">
                  <BarChart data={revenueByCategory} layout="vertical" margin={{ left: 0, right: 16 }}>
                    <YAxis dataKey="category" type="category" tickLine={false} axisLine={false} width={72} />
                    <XAxis type="number" hide />
                    <ChartTooltip
                      cursor={{ fill: "var(--muted)", opacity: 0.6 }}
                      content={<ChartTooltipContent hideLabel formatter={(v, _n, item) => <ChartTooltipRow color={item.payload.fill} label={item.payload.category} value={formatCurrency(Number(v))} />} />}
                    />
                    <Bar dataKey="value" radius={6} barSize={26} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          <Card className="gap-4 rounded-2xl shadow-none">
            <CardHeader>
              <CardTitle>Top performing tours</CardTitle>
              <CardDescription>By booked revenue this season</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Tour</TableHead>
                    <TableHead>Seats sold</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead className="w-1/3">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topTours.map((t) => {
                    const revenue = t.seatsBooked * t.price;
                    return (
                      <TableRow key={t.id}>
                        <TableCell className="pl-6">
                          <div className="flex items-center gap-3">
                            <img src={t.image} alt="" className="size-9 rounded-lg object-cover" loading="lazy" />
                            <div>
                              <div className="font-medium">{t.name}</div>
                              <div className="text-xs text-muted-foreground">{t.destination}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="tabular">{t.seatsBooked}</TableCell>
                        <TableCell className="tabular">{t.rating.toFixed(1)}</TableCell>
                        <TableCell className="pr-6">
                          <div className="flex items-center gap-3">
                            <Progress value={(revenue / maxTourRevenue) * 100} className="h-1.5" />
                            <span className="tabular w-16 text-right font-medium">{formatCompactCurrency(revenue)}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bookings">
          <Card className="rounded-2xl shadow-none">
            <CardHeader>
              <CardTitle>Bookings vs cancellations</CardTitle>
              <CardDescription>Monthly totals this year</CardDescription>
            </CardHeader>
            <CardContent className="px-2 sm:px-6">
              <ChartContainer config={bookingsConfig} className="aspect-auto h-[340px] w-full">
                <BarChart data={monthlyPerformance}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis tickLine={false} axisLine={false} width={44} />
                  <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="bookings" fill="var(--color-bookings)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="cancellations" fill="var(--color-cancellations)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="marketing">
          <div className="grid gap-4 xl:grid-cols-2">
            <Card className="rounded-2xl shadow-none">
              <CardHeader>
                <CardTitle>Conversion rate</CardTitle>
                <CardDescription>Visitors who completed a booking</CardDescription>
              </CardHeader>
              <CardContent className="px-2 sm:px-6">
                <ChartContainer config={conversionConfig} className="aspect-auto h-[280px] w-full">
                  <LineChart data={conversionTrend} margin={{ left: 4, right: 12, top: 8 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
                    <YAxis tickLine={false} axisLine={false} width={40} tickFormatter={(v) => `${v}%`} domain={[2, 4]} />
                    <ChartTooltip content={<ChartTooltipContent formatter={(v, _n, item) => <ChartTooltipRow color={item.color} label="Conversion" value={`${v}%`} />} />} />
                    <Line dataKey="rate" type="monotone" stroke="var(--color-rate)" strokeWidth={2.25} dot={{ r: 3, fill: "var(--color-rate)" }} />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-none">
              <CardHeader>
                <CardTitle>Traffic sources</CardTitle>
                <CardDescription>Visitors and conversion by channel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {trafficSources.map((s) => (
                  <div key={s.source} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{s.source}</span>
                      <span className="text-muted-foreground">
                        <span className="tabular">{formatNumber(s.visitors)}</span> visitors ·{" "}
                        <span className="tabular font-medium text-foreground">{s.conversion}%</span>
                      </span>
                    </div>
                    <Progress value={(s.visitors / maxVisitors) * 100} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}
