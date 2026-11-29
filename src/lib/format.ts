/** "Today" for the mock data set, so dates in the demo always look current. */
export const MOCK_TODAY = "2026-11-29";

/** All money in the app is Bangladeshi Taka, matching the backend (SSLCommerz, BDT). */
export const CURRENCY_SYMBOL = "৳";

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** ৳12,500 (Indian/Bangladeshi digit grouping: ৳1,25,000) */
export const formatBDT = (value: number) => `${CURRENCY_SYMBOL}${Math.round(value).toLocaleString("en-IN")}`;

export const formatCurrency = formatBDT;

export const formatCompactCurrency = (value: number) => `${CURRENCY_SYMBOL}${compactFormatter.format(value)}`;

export const formatNumber = (value: number) => value.toLocaleString("en-US");

export const formatDate = (value: string | Date) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const formatShortDate = (value: string | Date) =>
  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
