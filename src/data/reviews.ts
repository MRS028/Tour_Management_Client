import { avatar } from "./images";

export type ReviewStatus = "Published" | "Pending" | "Flagged";

export interface Review {
  id: string;
  customer: string;
  avatar: string;
  country: string;
  tour: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  status: ReviewStatus;
  helpful: number;
  reply?: string;
}

export const reviews: Review[] = [
  { id: "RV-501", customer: "Sophia Carter", avatar: avatar("women", 44), country: "United States", tour: "Santorini Sunset Escape", rating: 5, title: "Absolutely magical trip", body: "Every detail was handled perfectly — the cliffside suite, the private catamaran and Elena's local tips made it the best holiday we've ever had.", date: "2026-11-27", status: "Published", helpful: 24, reply: "Thank you Sophia! Elena says hello — we hope to see you again soon." },
  { id: "RV-502", customer: "Daniel Kim", avatar: avatar("men", 36), country: "South Korea", tour: "Tokyo & Kyoto Discovery", rating: 5, title: "Perfect balance of city and culture", body: "Haruto is a superstar guide. The tea ceremony in Kyoto and the late-night food tour in Shinjuku were highlights.", date: "2026-11-25", status: "Published", helpful: 18 },
  { id: "RV-503", customer: "Mia Anderson", avatar: avatar("women", 32), country: "Germany", tour: "Bali Wellness Retreat", rating: 4, title: "Relaxing, a little rushed on day 3", body: "Loved the yoga sessions and the villa. Day three had too many transfers, but the team adjusted quickly when we asked.", date: "2026-11-24", status: "Pending", helpful: 6 },
  { id: "RV-504", customer: "Henry Walker", avatar: avatar("men", 52), country: "New Zealand", tour: "Swiss Alps Glacier Trek", rating: 3, title: "Great views, gear could be better", body: "The scenery is unreal. Some of the rental crampons were worn out, which made the glacier day harder than it should be.", date: "2026-11-22", status: "Pending", helpful: 9 },
  { id: "RV-505", customer: "Isabella Garcia", avatar: avatar("women", 68), country: "Spain", tour: "Maldives Overwater Bliss", rating: 5, title: "Worth every penny", body: "Snorkelling straight from the villa, sunset dolphin cruise, flawless service. Aisha made us feel like family.", date: "2026-11-20", status: "Published", helpful: 31 },
  { id: "RV-506", customer: "Lucas Thompson", avatar: avatar("men", 12), country: "United States", tour: "Phuket Island Hopper", rating: 2, title: "Boat was overcrowded", body: "The islands were beautiful but the boat on day two had far more people than advertised. Not what we paid for.", date: "2026-11-18", status: "Flagged", helpful: 4 },
  { id: "RV-507", customer: "Charlotte Lee", avatar: avatar("women", 21), country: "Singapore", tour: "Parisian Art & Cuisine", rating: 5, title: "A food lover's dream", body: "Camille knows every hidden bakery in the Marais. The Louvre early access was a brilliant touch.", date: "2026-11-15", status: "Published", helpful: 15 },
  { id: "RV-508", customer: "Benjamin Clark", avatar: avatar("men", 41), country: "Ireland", tour: "Royal London Long Weekend", rating: 4, title: "Smooth and well organised", body: "Great hotel and perfectly timed transfers. Would have liked a bit more free time on Saturday.", date: "2026-11-12", status: "Published", helpful: 7 },
  { id: "RV-509", customer: "Ava Rodriguez", avatar: avatar("women", 90), country: "Argentina", tour: "Venice Canals by Night", rating: 5, title: "Romantic and unforgettable", body: "The night gondola ride and the private glass-blowing demo in Murano were magical.", date: "2026-11-09", status: "Pending", helpful: 3 },
  { id: "RV-510", customer: "Rahim Uddin", avatar: avatar("men", 61), country: "Bangladesh", tour: "Golden Triangle of India", rating: 4, title: "Taj Mahal at sunrise!", body: "Arjun's storytelling brought every fort to life. Long drives between cities, but the AC coach was comfortable.", date: "2026-11-05", status: "Published", helpful: 11 },
];
