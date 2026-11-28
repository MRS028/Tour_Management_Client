import { Bar, CartesianGrid, ComposedChart, Line, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { ChartTooltipRow } from "@/components/dashboard/chart-tooltip-row";
import { monthlyPerformance } from "@/data/analytics";
import { formatCurrency } from "@/lib/format";

const chartConfig = {
  revenue: { label: "Revenue", color: "var(--chart-1)" },
  target: { label: "Target", color: "var(--chart-4)" },
} satisfies ChartConfig;

export function MonthlyPerformance() {
  const data = monthlyPerformance.slice(-6);
  const hit = data.filter((m) => m.revenue >= m.target).length;
  const latest = data[data.length - 1];
  const attainment = (latest.revenue / latest.target) * 100;

  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Monthly Performance</CardTitle>
        <CardDescription>Revenue against monthly target</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted/60 p-3">
            <div className="text-xs text-muted-foreground">Target attainment</div>
            <div className="tabular mt-1 text-xl font-semibold">{attainment.toFixed(0)}%</div>
          </div>
          <div className="rounded-xl bg-muted/60 p-3">
            <div className="text-xs text-muted-foreground">Targets hit</div>
            <div className="tabular mt-1 text-xl font-semibold">
              {hit}
              <span className="text-sm font-normal text-muted-foreground"> / {data.length} months</span>
            </div>
          </div>
        </div>
        <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
          <ComposedChart data={data}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.6 }}
              content={
                <ChartTooltipContent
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
            <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[6, 6, 2, 2]} barSize={22} />
            <Line dataKey="target" type="monotone" stroke="var(--color-target)" strokeWidth={2} strokeDasharray="4 4" dot={false} />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
