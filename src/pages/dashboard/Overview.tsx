import { useState } from "react";
import { Link } from "react-router";
import { CalendarCheck, Compass, Download, DollarSign, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart } from "@/components/dashboard/overview/revenue-chart";
import { BookingStatsChart } from "@/components/dashboard/overview/booking-stats-chart";
import { MonthlyPerformance } from "@/components/dashboard/overview/monthly-performance";
import { PopularDestinations } from "@/components/dashboard/overview/popular-destinations";
import { RecentBookings } from "@/components/dashboard/overview/recent-bookings";
import { UpcomingTours } from "@/components/dashboard/overview/upcoming-tours";
import { kpis, type KpiMetric } from "@/data/analytics";
import { useProfile } from "@/hooks/useProfile";
import { formatCurrency, formatNumber } from "@/lib/format";

const KPI_ICONS: Record<KpiMetric["key"], typeof DollarSign> = {
  revenue: DollarSign,
  bookings: CalendarCheck,
  tours: Compass,
  customers: Users,
};

/** Mock period scaling so the period selector visibly changes the KPIs. */
const PERIODS = {
  month: { label: "This month", comparison: "vs last month", scale: 1 },
  quarter: { label: "This quarter", comparison: "vs last quarter", scale: 2.9 },
  year: { label: "This year", comparison: "vs last year", scale: 10.6 },
} as const;
type Period = keyof typeof PERIODS;

export default function Overview() {
  const [period, setPeriod] = useState<Period>("month");
  const currentUser = useProfile();
  const { scale, comparison } = PERIODS[period];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="mb-0"
        title={`Welcome back, ${currentUser.name.split(" ")[0]}`}
        description="Here is what is happening with your tours today."
        actions={
          <>
            <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
              <SelectTrigger className="w-36 bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PERIODS).map(([key, p]) => (
                  <SelectItem key={key} value={key}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" className="bg-card" onClick={() => toast.success("Report exported", { description: "overview-report.csv is downloading." })}>
              <Download /> Export
            </Button>
            <Button asChild>
              <Link to="/admin/tours?new=1">
                <Plus /> New tour
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          // tours is a point-in-time count, so it does not scale with the period
          const factor = kpi.key === "tours" ? 1 : scale;
          const value = kpi.value * factor;
          const previous = kpi.previous * factor;
          return (
            <StatCard
              key={kpi.key}
              label={kpi.label}
              icon={KPI_ICONS[kpi.key]}
              value={kpi.format === "currency" ? formatCurrency(value) : formatNumber(Math.round(value))}
              change={((value - previous) / previous) * 100}
              comparison={comparison}
              trend={kpi.trend}
            />
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart />
        </div>
        <BookingStatsChart />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <MonthlyPerformance />
        <PopularDestinations />
        <div className="lg:col-span-2 xl:col-span-1">
          <UpcomingTours />
        </div>
      </div>

      <RecentBookings />
    </div>
  );
}
