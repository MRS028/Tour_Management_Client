import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { weeklyBookings } from "@/data/analytics";

const chartConfig = {
  online: { label: "Online", color: "var(--chart-1)" },
  direct: { label: "Direct", color: "var(--chart-2)" },
  agents: { label: "Agents", color: "var(--chart-5)" },
} satisfies ChartConfig;

export function BookingStatsChart() {
  const total = weeklyBookings.reduce((s, d) => s + d.direct + d.agents + d.online, 0);

  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Booking Statistics</CardTitle>
        <CardDescription>Last 7 days by sales channel</CardDescription>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[236px] w-full">
          <BarChart data={weeklyBookings} margin={{ top: 4 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} />
            <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="online" stackId="a" fill="var(--color-online)" radius={[0, 0, 4, 4]} />
            <Bar dataKey="direct" stackId="a" fill="var(--color-direct)" />
            <Bar dataKey="agents" stackId="a" fill="var(--color-agents)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="justify-between text-sm">
        <span className="text-muted-foreground">Total this week</span>
        <span className="tabular font-semibold">{total.toLocaleString()} bookings</span>
      </CardFooter>
    </Card>
  );
}
