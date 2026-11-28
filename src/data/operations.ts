import { photo, PHOTOS } from "./images";

/* ---------------------------- Transportation ---------------------------- */

export const VEHICLE_TYPES = ["Luxury Coach", "Minivan", "SUV", "Speedboat", "Sedan"] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

export const VEHICLE_STATUSES = ["Operational", "In Service", "Maintenance"] as const;
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];

export interface Vehicle {
  id: string;
  name: string;
  plate: string;
  type: VehicleType;
  capacity: number;
  driver: string;
  base: string;
  status: VehicleStatus;
  nextService: string;
  utilization: number;
}

export const vehicles: Vehicle[] = [
  { id: "VH-01", name: "Mercedes Tourismo", plate: "ATH-4821", type: "Luxury Coach", capacity: 49, driver: "Nikos Pappas", base: "Santorini", status: "In Service", nextService: "2027-01-14", utilization: 86 },
  { id: "VH-02", name: "Toyota HiAce", plate: "DPS-2210", type: "Minivan", capacity: 12, driver: "Ketut Ariana", base: "Bali", status: "Operational", nextService: "2026-12-20", utilization: 72 },
  { id: "VH-03", name: "Riva Aquariva", plate: "MLE-0093", type: "Speedboat", capacity: 10, driver: "Ibrahim Shareef", base: "Maldives", status: "In Service", nextService: "2027-02-02", utilization: 91 },
  { id: "VH-04", name: "Volvo 9700", plate: "ZRH-7781", type: "Luxury Coach", capacity: 53, driver: "Marco Keller", base: "Swiss Alps", status: "Maintenance", nextService: "2026-11-30", utilization: 41 },
  { id: "VH-05", name: "Toyota Alphard", plate: "KYO-5530", type: "Minivan", capacity: 7, driver: "Kenji Watanabe", base: "Tokyo & Kyoto", status: "In Service", nextService: "2027-01-03", utilization: 88 },
  { id: "VH-06", name: "Mercedes V-Class", plate: "PAR-9174", type: "Minivan", capacity: 8, driver: "Julien Moreau", base: "Paris", status: "Operational", nextService: "2026-12-28", utilization: 64 },
  { id: "VH-07", name: "Land Cruiser", plate: "DXB-3302", type: "SUV", capacity: 6, driver: "Yousef Karim", base: "Dubai", status: "Operational", nextService: "2027-01-22", utilization: 58 },
  { id: "VH-08", name: "BMW 7 Series", plate: "LDN-6610", type: "Sedan", capacity: 3, driver: "James Clarke", base: "London", status: "In Service", nextService: "2027-02-11", utilization: 77 },
  { id: "VH-09", name: "Longtail Express", plate: "HKT-1129", type: "Speedboat", capacity: 14, driver: "Somchai Boon", base: "Phuket & Krabi", status: "Maintenance", nextService: "2026-12-02", utilization: 35 },
  { id: "VH-10", name: "Setra ComfortClass", plate: "ROM-2408", type: "Luxury Coach", capacity: 45, driver: "Luca Bianchi", base: "Rome", status: "Operational", nextService: "2027-01-09", utilization: 69 },
];

export interface Transfer {
  id: string;
  time: string;
  from: string;
  to: string;
  passengers: number;
  vehicleId: string;
  tour: string;
  state: "Scheduled" | "En route" | "Completed";
}

export const transfersToday: Transfer[] = [
  { id: "TF-901", time: "06:30", from: "Hotel Mystique", to: "Oia Harbour", passengers: 14, vehicleId: "VH-01", tour: "Santorini Sunset Escape", state: "Completed" },
  { id: "TF-902", time: "08:00", from: "Velana Airport", to: "Soneva Jani", passengers: 6, vehicleId: "VH-03", tour: "Maldives Overwater Bliss", state: "Completed" },
  { id: "TF-903", time: "09:15", from: "Kyoto Station", to: "Fushimi Inari", passengers: 7, vehicleId: "VH-05", tour: "Tokyo & Kyoto Discovery", state: "En route" },
  { id: "TF-904", time: "11:45", from: "The Savoy", to: "Windsor Castle", passengers: 3, vehicleId: "VH-08", tour: "Royal London Long Weekend", state: "En route" },
  { id: "TF-905", time: "14:00", from: "Ubud Center", to: "Tegallalang", passengers: 11, vehicleId: "VH-02", tour: "Bali Wellness Retreat", state: "Scheduled" },
  { id: "TF-906", time: "17:30", from: "Le Marais", to: "Seine Cruise Pier", passengers: 8, vehicleId: "VH-06", tour: "Parisian Art & Cuisine", state: "Scheduled" },
];

/* -------------------------------- Hotels -------------------------------- */

export interface Hotel {
  id: string;
  name: string;
  destination: string;
  country: string;
  stars: 3 | 4 | 5;
  image: string;
  pricePerNight: number;
  roomsTotal: number;
  roomsBooked: number;
  rating: number;
  reviews: number;
  amenities: ("wifi" | "pool" | "spa" | "breakfast" | "parking" | "gym")[];
  status: "Active" | "Paused";
  contractEnds: string;
}

export const hotels: Hotel[] = [
  { id: "HT-01", name: "Canaves Oia Suites", destination: "Santorini", country: "Greece", stars: 5, image: photo(PHOTOS.resortPool), pricePerNight: 690, roomsTotal: 24, roomsBooked: 21, rating: 4.9, reviews: 812, amenities: ["wifi", "pool", "spa", "breakfast"], status: "Active", contractEnds: "2027-10-31" },
  { id: "HT-02", name: "Ubud Hanging Gardens", destination: "Bali", country: "Indonesia", stars: 5, image: photo(PHOTOS.resort), pricePerNight: 420, roomsTotal: 38, roomsBooked: 27, rating: 4.8, reviews: 1204, amenities: ["wifi", "pool", "spa", "breakfast", "gym"], status: "Active", contractEnds: "2027-06-30" },
  { id: "HT-03", name: "Soneva Lagoon Villas", destination: "Maldives", country: "Maldives", stars: 5, image: photo(PHOTOS.maldives), pricePerNight: 1250, roomsTotal: 16, roomsBooked: 16, rating: 5.0, reviews: 436, amenities: ["wifi", "pool", "spa", "breakfast"], status: "Active", contractEnds: "2027-12-31" },
  { id: "HT-04", name: "The Alpine Lodge", destination: "Swiss Alps", country: "Switzerland", stars: 4, image: photo(PHOTOS.hotelExterior), pricePerNight: 380, roomsTotal: 42, roomsBooked: 19, rating: 4.6, reviews: 658, amenities: ["wifi", "spa", "breakfast", "parking"], status: "Active", contractEnds: "2027-04-15" },
  { id: "HT-05", name: "Hotel Le Marais", destination: "Paris", country: "France", stars: 4, image: photo(PHOTOS.hotelLobby), pricePerNight: 310, roomsTotal: 60, roomsBooked: 44, rating: 4.5, reviews: 1877, amenities: ["wifi", "breakfast", "gym"], status: "Active", contractEnds: "2027-03-31" },
  { id: "HT-06", name: "Kyoto Garden Ryokan", destination: "Tokyo & Kyoto", country: "Japan", stars: 4, image: photo(PHOTOS.hotelRoom), pricePerNight: 340, roomsTotal: 28, roomsBooked: 25, rating: 4.8, reviews: 942, amenities: ["wifi", "spa", "breakfast"], status: "Active", contractEnds: "2027-08-31" },
  { id: "HT-07", name: "Marina Skyline Hotel", destination: "Dubai", country: "UAE", stars: 5, image: photo(PHOTOS.hotelPool), pricePerNight: 520, roomsTotal: 120, roomsBooked: 58, rating: 4.4, reviews: 2310, amenities: ["wifi", "pool", "spa", "gym", "parking"], status: "Paused", contractEnds: "2026-12-31" },
  { id: "HT-08", name: "Phuket Beach Resort", destination: "Phuket & Krabi", country: "Thailand", stars: 3, image: photo(PHOTOS.tropicalBeach), pricePerNight: 160, roomsTotal: 80, roomsBooked: 61, rating: 4.3, reviews: 1543, amenities: ["wifi", "pool", "breakfast", "parking"], status: "Active", contractEnds: "2027-05-31" },
];
