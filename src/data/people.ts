import { avatar } from "./images";

export type AccountStatus = "Active" | "Inactive" | "Blocked";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  avatar: string;
  bookings: number;
  totalSpent: number;
  rating: number;
  status: AccountStatus;
  joined: string;
  tier: "Standard" | "Gold" | "Platinum";
}

export interface Guide {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  languages: string[];
  specialty: string;
  region: string;
  toursLed: number;
  rating: number;
  experienceYears: number;
  status: "Available" | "On Tour" | "On Leave";
}

const c = (
  id: number, name: string, gender: "men" | "women", pic: number, country: string,
  bookings: number, totalSpent: number, rating: number, status: AccountStatus,
  joined: string, tier: Customer["tier"],
): Customer => ({
  id: `CU-${3000 + id}`,
  name,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@mail.com`,
  phone: `+1 (555) ${String(200 + id * 7).padStart(3, "0")}-${String(1000 + id * 137).slice(0, 4)}`,
  country,
  avatar: avatar(gender, pic),
  bookings,
  totalSpent,
  rating,
  status,
  joined,
  tier,
});

export const customers: Customer[] = [
  c(1, "Sophia Carter", "women", 44, "United States", 9, 18420, 4.9, "Active", "2024-03-12", "Platinum"),
  c(2, "Liam Johnson", "men", 46, "Canada", 4, 6120, 4.7, "Active", "2024-07-02", "Gold"),
  c(3, "Amelia Brown", "women", 65, "United Kingdom", 6, 11280, 4.8, "Active", "2023-11-21", "Gold"),
  c(4, "Noah Williams", "men", 22, "Australia", 2, 2980, 4.5, "Active", "2025-02-17", "Standard"),
  c(5, "Isabella Garcia", "women", 68, "Spain", 7, 13640, 4.9, "Active", "2023-09-08", "Platinum"),
  c(6, "Ethan Martinez", "men", 75, "Mexico", 3, 4210, 4.4, "Inactive", "2024-12-01", "Standard"),
  c(7, "Mia Anderson", "women", 32, "Germany", 5, 8760, 4.6, "Active", "2024-05-19", "Gold"),
  c(8, "Lucas Thompson", "men", 12, "United States", 1, 1290, 4.2, "Blocked", "2025-06-30", "Standard"),
  c(9, "Charlotte Lee", "women", 21, "Singapore", 8, 16930, 4.8, "Active", "2023-08-14", "Platinum"),
  c(10, "Benjamin Clark", "men", 41, "Ireland", 3, 5120, 4.6, "Active", "2025-01-09", "Standard"),
  c(11, "Ava Rodriguez", "women", 90, "Argentina", 4, 7340, 4.7, "Active", "2024-09-23", "Gold"),
  c(12, "Henry Walker", "men", 52, "New Zealand", 2, 3360, 4.3, "Inactive", "2025-04-11", "Standard"),
  c(13, "Harper Hall", "women", 17, "United States", 6, 10980, 4.8, "Active", "2024-01-30", "Gold"),
  c(14, "Daniel Kim", "men", 36, "South Korea", 5, 9450, 4.7, "Active", "2024-10-16", "Gold"),
  c(15, "Evelyn Wright", "women", 79, "Canada", 1, 2140, 4.5, "Active", "2025-08-05", "Standard"),
  c(16, "Rahim Uddin", "men", 61, "Bangladesh", 3, 4870, 4.6, "Active", "2025-03-27", "Standard"),
];

const g = (
  id: number, name: string, gender: "men" | "women", pic: number, languages: string[],
  specialty: string, region: string, toursLed: number, rating: number, experienceYears: number,
  status: Guide["status"],
): Guide => ({
  id: `GD-${500 + id}`,
  name,
  email: `${name.split(" ")[0].toLowerCase()}@tourpro.app`,
  phone: `+44 20 7946 0${String(100 + id * 11).slice(0, 3)}`,
  avatar: avatar(gender, pic),
  languages,
  specialty,
  region,
  toursLed,
  rating,
  experienceYears,
  status,
});

export const guides: Guide[] = [
  g(1, "Elena Petrova", "women", 33, ["English", "Greek", "Russian"], "Island & Sailing", "Greece", 148, 4.9, 9, "On Tour"),
  g(2, "Made Wirawan", "men", 58, ["English", "Indonesian"], "Wellness & Culture", "Bali", 203, 4.8, 12, "Available"),
  g(3, "Haruto Sato", "men", 8, ["English", "Japanese"], "Heritage & Food", "Japan", 176, 4.9, 10, "On Tour"),
  g(4, "Lukas Meier", "men", 29, ["English", "German", "French"], "Alpine Trekking", "Switzerland", 121, 4.7, 8, "Available"),
  g(5, "Camille Laurent", "women", 50, ["English", "French"], "Art & Gastronomy", "France", 98, 4.6, 6, "Available"),
  g(6, "Giulia Romano", "women", 26, ["English", "Italian", "Spanish"], "History & Architecture", "Italy", 164, 4.8, 11, "On Tour"),
  g(7, "Omar Haddad", "men", 67, ["English", "Arabic"], "Desert Expeditions", "UAE", 87, 4.5, 5, "On Leave"),
  g(8, "Aisha Rasheed", "women", 47, ["English", "Dhivehi"], "Marine & Diving", "Maldives", 112, 5.0, 7, "Available"),
  g(9, "Niran Chai", "men", 15, ["English", "Thai"], "Island Hopping", "Thailand", 139, 4.7, 9, "Available"),
  g(10, "Arjun Mehta", "men", 71, ["English", "Hindi"], "Palaces & Forts", "India", 92, 4.6, 6, "On Tour"),
  g(11, "Oliver Bennett", "men", 3, ["English"], "Royal London", "United Kingdom", 156, 4.5, 13, "Available"),
];
