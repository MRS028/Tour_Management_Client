export interface KpiMetric {
  key: "revenue" | "bookings" | "tours" | "customers";
  label: string;
  value: number;
  previous: number;
  format: "currency" | "number";
  /** last 8 periods, used for the sparkline */
  trend: number[];
}

export const kpis: KpiMetric[] = [
  { key: "revenue", label: "Total Revenue", value: 284_620, previous: 241_380, format: "currency", trend: [18, 22, 21, 26, 24, 29, 31, 34] },
  { key: "bookings", label: "Total Bookings", value: 1_486, previous: 1_312, format: "number", trend: [30, 28, 34, 33, 38, 36, 41, 44] },
  { key: "tours", label: "Active Tours", value: 42, previous: 44, format: "number", trend: [46, 45, 47, 44, 45, 43, 44, 42] },
  { key: "customers", label: "Total Customers", value: 8_942, previous: 8_105, format: "number", trend: [60, 62, 63, 66, 68, 70, 73, 76] },
];

/** Monthly revenue vs. last year (Area chart) and bookings (Bar chart). */
export const monthlyPerformance = [
  { month: "Jan", revenue: 152_400, lastYear: 128_900, bookings: 812, cancellations: 41, target: 150_000 },
  { month: "Feb", revenue: 168_200, lastYear: 134_100, bookings: 874, cancellations: 38, target: 160_000 },
  { month: "Mar", revenue: 191_800, lastYear: 149_600, bookings: 962, cancellations: 44, target: 175_000 },
  { month: "Apr", revenue: 205_300, lastYear: 171_200, bookings: 1_034, cancellations: 52, target: 190_000 },
  { month: "May", revenue: 236_900, lastYear: 189_400, bookings: 1_148, cancellations: 47, target: 210_000 },
  { month: "Jun", revenue: 268_400, lastYear: 221_700, bookings: 1_286, cancellations: 58, target: 240_000 },
  { month: "Jul", revenue: 301_200, lastYear: 254_300, bookings: 1_402, cancellations: 61, target: 270_000 },
  { month: "Aug", revenue: 294_800, lastYear: 262_900, bookings: 1_377, cancellations: 55, target: 280_000 },
  { month: "Sep", revenue: 248_100, lastYear: 214_600, bookings: 1_189, cancellations: 49, target: 250_000 },
  { month: "Oct", revenue: 231_600, lastYear: 198_200, bookings: 1_096, cancellations: 43, target: 230_000 },
  { month: "Nov", revenue: 284_620, lastYear: 241_380, bookings: 1_486, cancellations: 50, target: 260_000 },
  { month: "Dec", revenue: 0, lastYear: 276_500, bookings: 0, cancellations: 0, target: 300_000 },
].filter((m) => m.revenue > 0);

/** Last 7 days of bookings by channel (stacked bar). */
export const weeklyBookings = [
  { day: "Mon", direct: 38, agents: 22, online: 54 },
  { day: "Tue", direct: 42, agents: 19, online: 61 },
  { day: "Wed", direct: 35, agents: 27, online: 58 },
  { day: "Thu", direct: 47, agents: 24, online: 66 },
  { day: "Fri", direct: 52, agents: 31, online: 79 },
  { day: "Sat", direct: 61, agents: 18, online: 92 },
  { day: "Sun", direct: 44, agents: 14, online: 71 },
];

export const popularDestinations = [
  { name: "Santorini", country: "Greece", bookings: 412, share: 0.24, growth: 18.2 },
  { name: "Bali", country: "Indonesia", bookings: 356, share: 0.21, growth: 12.6 },
  { name: "Tokyo & Kyoto", country: "Japan", bookings: 298, share: 0.17, growth: 24.1 },
  { name: "Maldives", country: "Maldives", bookings: 241, share: 0.14, growth: 9.4 },
  { name: "Swiss Alps", country: "Switzerland", bookings: 187, share: 0.11, growth: -3.2 },
];

export const revenueByCategory = [
  { category: "Luxury", value: 98_400, fill: "var(--color-luxury)" },
  { category: "Cultural", value: 72_100, fill: "var(--color-cultural)" },
  { category: "Beach", value: 51_800, fill: "var(--color-beach)" },
  { category: "Adventure", value: 38_900, fill: "var(--color-adventure)" },
  { category: "Other", value: 23_420, fill: "var(--color-other)" },
];

export const trafficSources = [
  { source: "Organic search", visitors: 42_180, conversion: 3.8 },
  { source: "Paid social", visitors: 28_940, conversion: 2.1 },
  { source: "Travel agents", visitors: 12_610, conversion: 6.4 },
  { source: "Email", visitors: 9_870, conversion: 5.2 },
  { source: "Referrals", visitors: 6_320, conversion: 4.7 },
];
