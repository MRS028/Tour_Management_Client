import { Label, Pie, PieChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { Booking, PaymentMethod } from "@/data/bookings";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";

// chart keys must be CSS-variable safe, so methods map to short keys
const METHOD_KEYS: Record<PaymentMethod, string> = {
  Visa: "visa",
  Mastercard: "mastercard",
  PayPal: "paypal",
  "Bank Transfer": "bank",
  SSLCommerz: "sslcommerz",
};

const chartConfig = {
  visa: { label: "Visa", color: "var(--chart-1)" },
  mastercard: { label: "Mastercard", color: "var(--chart-2)" },
  paypal: { label: "PayPal", color: "var(--chart-3)" },
  bank: { label: "Bank Transfer", color: "var(--chart-4)" },
  sslcommerz: { label: "SSLCommerz", color: "var(--chart-5)" },
} satisfies ChartConfig;

/** Donut of paid volume by payment method. */
export function PaymentMethodsChart({ payments }: { payments: Booking[] }) {
  const paid = payments.filter((p) => p.paymentStatus === "Paid");
  const total = paid.reduce((s, p) => s + p.amount, 0);
  const data = (Object.keys(METHOD_KEYS) as PaymentMethod[]).map((method) => ({
    key: METHOD_KEYS[method],
    method,
    value: paid.filter((p) => p.paymentMethod === method).reduce((s, p) => s + p.amount, 0),
    fill: `var(--color-${METHOD_KEYS[method]})`,
  }));

  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Payment methods</CardTitle>
        <CardDescription>Share of collected volume</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[220px]">
          <PieChart>
            <ChartTooltip
              content={<ChartTooltipContent hideLabel nameKey="key" formatter={(value, _name, item) => `${item.payload.method}: ${formatCurrency(Number(value))}`} />}
            />
            <Pie data={data} dataKey="value" nameKey="key" innerRadius={62} outerRadius={90} strokeWidth={3} stroke="var(--card)">
              <Label
                content={({ viewBox }) =>
                  viewBox && "cx" in viewBox ? (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-xl font-semibold">
                        {formatCompactCurrency(total)}
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 20} className="fill-muted-foreground text-xs">
                        collected
                      </tspan>
                    </text>
                  ) : null
                }
              />
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="mt-4 space-y-2">
          {data.map((d) => (
            <div key={d.key} className="flex items-center gap-2 text-sm">
              <span className="size-2.5 rounded-[3px]" style={{ background: chartConfig[d.key as keyof typeof chartConfig].color }} />
              <span className="text-muted-foreground">{d.method}</span>
              <span className="tabular ml-auto font-medium">{total ? Math.round((d.value / total) * 100) : 0}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
