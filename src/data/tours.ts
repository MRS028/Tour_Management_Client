import { photo, PHOTOS } from "./images";

export const TOUR_CATEGORIES = ["Beach", "Adventure", "Cultural", "Luxury", "Wellness", "City Break"] as const;
export type TourCategory = (typeof TOUR_CATEGORIES)[number];

export const TOUR_STATUSES = ["Active", "Draft", "Sold Out", "Archived"] as const;
export type TourStatus = (typeof TOUR_STATUSES)[number];

export interface Tour {
  id: string;
  name: string;
  destination: string;
  country: string;
  category: TourCategory;
  status: TourStatus;
  durationDays: number;
  price: number;
  seatsTotal: number;
  seatsBooked: number;
  rating: number;
  reviews: number;
  startDate: string;
  image: string;
  guide: string;
}

export const tours: Tour[] = [
  { id: "TR-1001", name: "Santorini Sunset Escape", destination: "Santorini", country: "Greece", category: "Luxury", status: "Active", durationDays: 6, price: 2140, seatsTotal: 16, seatsBooked: 13, rating: 4.9, reviews: 214, startDate: "2026-12-08", image: photo(PHOTOS.santorini), guide: "Elena Petrova" },
  { id: "TR-1002", name: "Bali Wellness Retreat", destination: "Bali", country: "Indonesia", category: "Wellness", status: "Active", durationDays: 8, price: 1680, seatsTotal: 20, seatsBooked: 14, rating: 4.8, reviews: 187, startDate: "2026-12-12", image: photo(PHOTOS.bali), guide: "Made Wirawan" },
  { id: "TR-1003", name: "Maldives Overwater Bliss", destination: "Maldives", country: "Maldives", category: "Luxury", status: "Sold Out", durationDays: 5, price: 3920, seatsTotal: 10, seatsBooked: 10, rating: 5.0, reviews: 96, startDate: "2026-12-18", image: photo(PHOTOS.maldives), guide: "Aisha Rasheed" },
  { id: "TR-1004", name: "Swiss Alps Glacier Trek", destination: "Swiss Alps", country: "Switzerland", category: "Adventure", status: "Active", durationDays: 7, price: 2560, seatsTotal: 14, seatsBooked: 6, rating: 4.7, reviews: 132, startDate: "2027-01-10", image: photo(PHOTOS.alpineRange), guide: "Lukas Meier" },
  { id: "TR-1005", name: "Tokyo & Kyoto Discovery", destination: "Tokyo & Kyoto", country: "Japan", category: "Cultural", status: "Active", durationDays: 10, price: 3280, seatsTotal: 18, seatsBooked: 15, rating: 4.9, reviews: 241, startDate: "2026-12-20", image: photo(PHOTOS.tokyo), guide: "Haruto Sato" },
  { id: "TR-1006", name: "Parisian Art & Cuisine", destination: "Paris", country: "France", category: "City Break", status: "Active", durationDays: 4, price: 1290, seatsTotal: 24, seatsBooked: 11, rating: 4.6, reviews: 158, startDate: "2026-12-05", image: photo(PHOTOS.paris), guide: "Camille Laurent" },
  { id: "TR-1007", name: "Dubai Desert & Skyline", destination: "Dubai", country: "UAE", category: "Luxury", status: "Draft", durationDays: 5, price: 1890, seatsTotal: 20, seatsBooked: 0, rating: 4.5, reviews: 0, startDate: "2027-02-02", image: photo(PHOTOS.dubai), guide: "Omar Haddad" },
  { id: "TR-1008", name: "Venice Canals by Night", destination: "Venice", country: "Italy", category: "Cultural", status: "Active", durationDays: 3, price: 980, seatsTotal: 12, seatsBooked: 9, rating: 4.6, reviews: 88, startDate: "2026-12-14", image: photo(PHOTOS.venice), guide: "Giulia Romano" },
  { id: "TR-1009", name: "Phuket Island Hopper", destination: "Phuket & Krabi", country: "Thailand", category: "Beach", status: "Active", durationDays: 7, price: 1340, seatsTotal: 22, seatsBooked: 17, rating: 4.7, reviews: 176, startDate: "2026-12-22", image: photo(PHOTOS.thailand), guide: "Niran Chai" },
  { id: "TR-1010", name: "Eternal Rome Heritage Walk", destination: "Rome", country: "Italy", category: "Cultural", status: "Active", durationDays: 5, price: 1450, seatsTotal: 16, seatsBooked: 7, rating: 4.7, reviews: 121, startDate: "2027-01-05", image: photo(PHOTOS.rome), guide: "Giulia Romano" },
  { id: "TR-1011", name: "Golden Triangle of India", destination: "Agra & Jaipur", country: "India", category: "Cultural", status: "Active", durationDays: 8, price: 1180, seatsTotal: 20, seatsBooked: 12, rating: 4.6, reviews: 104, startDate: "2027-01-15", image: photo(PHOTOS.tajMahal), guide: "Arjun Mehta" },
  { id: "TR-1012", name: "Alpine Lakes Photography", destination: "Swiss Alps", country: "Switzerland", category: "Adventure", status: "Archived", durationDays: 6, price: 2290, seatsTotal: 10, seatsBooked: 0, rating: 4.8, reviews: 64, startDate: "2026-09-12", image: photo(PHOTOS.mountainLake), guide: "Lukas Meier" },
  { id: "TR-1013", name: "Royal London Long Weekend", destination: "London", country: "United Kingdom", category: "City Break", status: "Active", durationDays: 4, price: 1160, seatsTotal: 24, seatsBooked: 19, rating: 4.5, reviews: 143, startDate: "2026-12-11", image: photo(PHOTOS.london), guide: "Oliver Bennett" },
  { id: "TR-1014", name: "Tropical Beach Hideaway", destination: "Bali", country: "Indonesia", category: "Beach", status: "Draft", durationDays: 6, price: 1420, seatsTotal: 18, seatsBooked: 0, rating: 4.7, reviews: 0, startDate: "2027-02-14", image: photo(PHOTOS.tropicalBeach), guide: "Made Wirawan" },
];
