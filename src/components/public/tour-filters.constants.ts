/** Filter options for the public tours page. */
export const PRICE_RANGES = {
  any: { label: "Any price", min: 0, max: Infinity },
  budget: { label: "Under ৳8,000", min: 0, max: 7999 },
  mid: { label: "৳8,000 – ৳12,000", min: 8000, max: 12000 },
  premium: { label: "Above ৳12,000", min: 12001, max: Infinity },
} as const;

export const DURATIONS = {
  any: { label: "Any length", min: 0, max: Infinity },
  day: { label: "Day trip", min: 1, max: 1 },
  short: { label: "2–3 days", min: 2, max: 3 },
  long: { label: "4+ days", min: 4, max: Infinity },
} as const;

export interface TourFilterState {
  q: string;
  categories: string[];
  division: string;
  price: keyof typeof PRICE_RANGES;
  duration: keyof typeof DURATIONS;
}
