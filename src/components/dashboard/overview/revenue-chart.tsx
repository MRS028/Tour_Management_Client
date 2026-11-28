import { useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ChartTooltipRow } from "@/components/dashboard/chart-tooltip-row";
import { monthlyPerformance } from "@/data/analytics";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";

const chartConfig = {
  revenue: { label: "This year", color: "var(--chart-1)" },
  lastYear: { label: "Last year", color: "var(--chart-5)" },
} satisfies ChartConfig;

const RANGES = { "3m": 3, "6m": 6, "12m": 12 } as const;
type Range = keyof typeof RANGES;

export function RevenueChart() {
  const [range, setRange] = useState<Range>("12m");
  const data = monthlyPerformance.slice(-RANGES[range]);
  const total = data.reduce((sum, m) => sum + m.revenue, 0);
  const lastTotal = data.reduce((sum, m) => sum + m.lastYear, 0);
  const growth = ((total - lastTotal) / lastTotal) * 100;

  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Revenue Overview</CardTitle>
        <CardDescription>
          <span className="tabular text-lg font-semibold text-foreground">{formatCurrency(total)}</span>
          <span className="ml-2 text-success">+{growth.toFixed(1)}%</span> vs last year
        </CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            size="sm"
            variant="outline"
            value={range}
            onValueChange={(v) => v && setRange(v as Range)}
          >
            <ToggleGroupItem value="3m" className="px-3">3M</ToggleGroupItem>
            <ToggleGroupItem value="6m" className="px-3">6M</ToggleGroupItem>
            <ToggleGroupItem value="12m" className="px-3">YTD</ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
          <AreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
            <YAxis tickLine={false} axisLine={false} width={52} tickFormatter={(v) => formatCompactCurrency(v)} />
            <ChartTooltip
              cursor={{ strokeDasharray: "4 4" }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  formatter={(value, name, item) => (
                    <ChartTooltipRow
                      color={item.color}
                      label={chartConfig[name as keyof typeof chartConfig]?.label}
                      value={formatCurrency(Number(value))}
                    />
                  )}
                />
              }
            />
            <Area dataKey="lastYear" type="monotone" stroke="var(--color-lastYear)" strokeDasharray="5 5" strokeWidth={1.5} fill="transparent" />
            <Area dataKey="revenue" type="monotone" stroke="var(--color-revenue)" strokeWidth={2.25} fill="url(#fillRevenue)" activeDot={{ r: 4 }} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
