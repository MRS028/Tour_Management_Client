/** "Today" for the mock data set, so dates in the demo always look current. */
export const MOCK_TODAY = "2026-11-29";

/** Shared formatters — change CURRENCY here to switch the whole app (e.g. "BDT"). */
export const CURRENCY = "USD";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatCurrency = (value: number) => currencyFormatter.format(value);

/** Public site prices are in Bangladeshi Taka, matching the backend. */
export const formatBDT = (value: number) => `৳${value.toLocaleString("en-IN")}`;

export const formatCompactCurrency = (value: number) =>
  `$${compactFormatter.format(value)}`;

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
