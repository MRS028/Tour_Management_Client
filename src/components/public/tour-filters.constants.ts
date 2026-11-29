/** Budget ranges sent to the API as minPrice / maxPrice. */
export const PRICE_RANGES = {
  any: { label: "Any price" },
  budget: { label: "Under ৳8,000", maxPrice: 7999 },
  mid: { label: "৳8,000 – ৳12,000", minPrice: 8000, maxPrice: 12000 },
  premium: { label: "Above ৳12,000", minPrice: 12001 },
} as const;

export type PriceRange = keyof typeof PRICE_RANGES;

/** Sort options → backend QueryBuilder `sort` param. */
export const SORTS = {
  "startDate": "Next departure",
  "costFrom": "Price: low to high",
  "-costFrom": "Price: high to low",
  "-createdAt": "Newest",
} as const;

export type SortKey = keyof typeof SORTS;

export interface TourFilterState {
  q: string;
  tourType: string;
  division: string;
  price: PriceRange;
}
