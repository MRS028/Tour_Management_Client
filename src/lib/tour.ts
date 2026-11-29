import type { Tour } from "@/types/api";
import { photo, PHOTOS } from "@/data/images";

/** Inclusive length in days from startDate/endDate (falls back to the itinerary length). */
export function tourDays(tour: Pick<Tour, "startDate" | "endDate" | "tourPlan">) {
  if (tour.startDate && tour.endDate) {
    const ms = new Date(tour.endDate).getTime() - new Date(tour.startDate).getTime();
    return Math.max(1, Math.round(ms / 864e5) + 1);
  }
  return Math.max(1, tour.tourPlan?.length ?? 1);
}

export const tourImage = (tour: Pick<Tour, "thumbnail" | "images">) =>
  tour.thumbnail || tour.images?.[0] || photo(PHOTOS.travelFlatlay);

export const isUpcoming = (tour: Pick<Tour, "startDate">) => !tour.startDate || new Date(tour.startDate).getTime() >= Date.now();
