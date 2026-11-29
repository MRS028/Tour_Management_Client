/**
 * Public-site catalog. Mirrors the backend seed (Backend/src/scripts/data/tours.data.ts)
 * so the website shows the same 12 Bangladesh tours that are in the database.
 */
import { photo, PHOTOS } from "./images";

export const PUBLIC_CATEGORIES = ["Beach & Island", "Hill Tracks", "Nature & Wildlife", "Cultural & Heritage", "Adventure", "Relaxation"] as const;
export type PublicCategory = (typeof PUBLIC_CATEGORIES)[number];

export const DIVISIONS = ["Chattogram", "Sylhet", "Khulna", "Barishal", "Rajshahi", "Dhaka"] as const;
export type DivisionName = (typeof DIVISIONS)[number];

export interface PublicTour {
  slug: string;
  title: string;
  division: DivisionName;
  category: PublicCategory;
  location: string;
  description: string;
  price: number;
  days: number;
  startDate: string;
  departure: string;
  maxGuest: number;
  minAge: number;
  rating: number;
  reviews: number;
  images: string[];
  included: string[];
  excluded: string[];
  amenities: string[];
  plan: string[];
  featured?: boolean;
}

const standardIncluded = ["AC transport from Dhaka", "Hotel accommodation (twin sharing)", "Daily breakfast", "Professional tour guide"];
const standardExcluded = ["Personal expenses", "Travel insurance", "Tips for guide and driver"];

export const publicTours: PublicTour[] = [
  {
    slug: "coxs-bazar-beach-escape-tour", title: "Cox's Bazar Beach Escape", division: "Chattogram", category: "Beach & Island", location: "Cox's Bazar",
    description: "Three relaxed days on the world's longest natural sea beach, with a Marine Drive sunset ride to Inani and Himchari waterfall.",
    price: 12500, days: 3, startDate: "2026-12-12", departure: "Dhaka (Arambagh)", maxGuest: 30, minAge: 5, rating: 4.8, reviews: 312, featured: true,
    images: [photo(PHOTOS.tropicalBeach, 1400), photo(PHOTOS.aerialBeach), photo(PHOTOS.resort)],
    included: [...standardIncluded, "Marine Drive jeep ride", "Sea-view hotel room"], excluded: standardExcluded, amenities: ["Wi-Fi", "Swimming pool", "Beach access", "Restaurant"],
    plan: ["Night bus from Dhaka, arrive in the morning, check in and relax on Laboni Point beach.", "Marine Drive to Himchari waterfall and Inani beach, sunset at Sugandha Point.", "Free morning for shopping at Burmese Market, evening departure to Dhaka."],
  },
  {
    slug: "saint-martins-island-coral-getaway-tour", title: "Saint Martin's Island Coral Getaway", division: "Chattogram", category: "Beach & Island", location: "Saint Martin's Island",
    description: "Cruise from Teknaf to Bangladesh's only coral island, stay overnight on the island and visit Chheradwip at low tide.",
    price: 15800, days: 4, startDate: "2027-01-08", departure: "Dhaka (Sayedabad)", maxGuest: 24, minAge: 8, rating: 4.9, reviews: 241, featured: true,
    images: [photo(PHOTOS.coconutBeach, 1400), photo(PHOTOS.aerialBeach), photo(PHOTOS.tropicalBeach)],
    included: [...standardIncluded, "Teknaf–Saint Martin ship ticket", "Seafood barbecue dinner"], excluded: [...standardExcluded, "Snorkelling gear rental"], amenities: ["Beach resort", "Bonfire night", "Generator backup"],
    plan: ["Overnight bus to Teknaf.", "Ship to Saint Martin, check in, sunset at the west beach, barbecue night.", "Trolley ride to Chheradwip, swimming and coral viewing, evening free.", "Ship back to Teknaf, bus to Dhaka."],
  },
  {
    slug: "sundarbans-mangrove-safari-tour", title: "Sundarbans Mangrove Safari", division: "Khulna", category: "Nature & Wildlife", location: "Sundarbans",
    description: "A three-day boat safari deep into the Sundarbans with forest guards — tiger tracks, spotted deer, crocodiles and quiet canals at dawn.",
    price: 18900, days: 3, startDate: "2026-12-18", departure: "Khulna", maxGuest: 20, minAge: 10, rating: 4.9, reviews: 198, featured: true,
    images: [photo(PHOTOS.forest, 1400), photo(PHOTOS.thailand), photo(PHOTOS.lakeBoat)],
    included: ["Cabin on a launch boat", "All meals on board", "Forest permits", "Armed forest guard", "Country-boat canal rides"], excluded: standardExcluded, amenities: ["Private cabins", "Sun deck", "Life jackets"],
    plan: ["Board the launch in Khulna, cruise to Harbaria eco-trail.", "Dawn canal ride at Kotka, walk to Jamtola beach and watchtower.", "Kochikhali wildlife trail, Karamjal crocodile centre, return to Khulna."],
  },
  {
    slug: "sajek-valley-cloud-retreat-tour", title: "Sajek Valley Cloud Retreat", division: "Chattogram", category: "Hill Tracks", location: "Sajek Valley, Rangamati",
    description: "Wake up above the clouds in Sajek, ride a chander gari through Khagrachari's hills and visit Alutila cave and Risang waterfall.",
    price: 9800, days: 3, startDate: "2026-12-05", departure: "Dhaka (Kalabagan)", maxGuest: 28, minAge: 6, rating: 4.8, reviews: 276, featured: true,
    images: [photo(PHOTOS.cloudHills, 1400), photo(PHOTOS.mistyHills), photo(PHOTOS.valleyRoad)],
    included: [...standardIncluded, "Chander gari (jeep) for hill roads", "Army escort fee"], excluded: standardExcluded, amenities: ["Hill cottage", "Sunrise viewpoint", "Local food"],
    plan: ["Night bus to Khagrachari, jeep to Sajek, sunset at Konglak Para.", "Sunrise over the clouds at Helipad, Ruilui Para walk, evening bonfire.", "Alutila cave and Risang waterfall, return to Dhaka overnight."],
  },
  {
    slug: "bandarban-peaks-and-waterfalls-tour", title: "Bandarban Peaks & Waterfalls", division: "Chattogram", category: "Adventure", location: "Bandarban",
    description: "Trek the hill tracts: Nilgiri and Nilachal viewpoints, Shoilo Propat falls and a hike to Boga Lake with an overnight homestay.",
    price: 14200, days: 4, startDate: "2027-01-15", departure: "Dhaka (Fakirapool)", maxGuest: 16, minAge: 14, rating: 4.7, reviews: 154, featured: true,
    images: [photo(PHOTOS.mistyHills, 1400), photo(PHOTOS.waterfall), photo(PHOTOS.cloudHills)],
    included: [...standardIncluded, "Local trekking guide", "Boga Lake homestay", "All meals on trek days"], excluded: [...standardExcluded, "Trekking shoes"], amenities: ["Homestay", "Camping gear", "First-aid kit"],
    plan: ["Arrive in Bandarban, Nilachal sunset viewpoint.", "Jeep to Ruma, trek to Boga Lake, overnight in a Bawm homestay.", "Return trek, Shoilo Propat waterfall on the way.", "Nilgiri viewpoint at sunrise, Golden Temple, bus to Dhaka."],
  },
  {
    slug: "rangamati-kaptai-lake-cruise-tour", title: "Rangamati Kaptai Lake Cruise", division: "Chattogram", category: "Relaxation", location: "Rangamati",
    description: "Slow days on turquoise Kaptai Lake: the hanging bridge, Shuvolong waterfall, floating restaurants and the Chakma royal palace.",
    price: 8900, days: 3, startDate: "2026-12-26", departure: "Dhaka (Kalabagan)", maxGuest: 26, minAge: 3, rating: 4.6, reviews: 132,
    images: [photo(PHOTOS.lakeBoat, 1400), photo(PHOTOS.forestBridge), photo(PHOTOS.mistyHills)],
    included: [...standardIncluded, "Full-day private engine boat"], excluded: standardExcluded, amenities: ["Lake-view resort", "Boat ride", "Restaurant"],
    plan: ["Arrive, hanging bridge and Rajban Vihara.", "Full-day lake cruise to Shuvolong waterfall and Peda Ting Ting island restaurant.", "Tribal handicraft market, return to Dhaka."],
  },
  {
    slug: "sylhet-tea-gardens-and-ratargul-tour", title: "Sylhet Tea Gardens & Ratargul", division: "Sylhet", category: "Nature & Wildlife", location: "Sylhet & Srimangal",
    description: "Row through Ratargul swamp forest, stand on Jaflong's stone-filled river and walk the endless tea estates of Srimangal.",
    price: 11500, days: 4, startDate: "2026-12-10", departure: "Dhaka (Kamalapur)", maxGuest: 24, minAge: 4, rating: 4.8, reviews: 221, featured: true,
    images: [photo(PHOTOS.greenHills, 1400), photo(PHOTOS.forest), photo(PHOTOS.valleyRoad)],
    included: [...standardIncluded, "Intercity train tickets", "Ratargul boat ride", "Seven-layer tea tasting"], excluded: standardExcluded, amenities: ["Tea resort", "Swimming pool", "Wi-Fi"],
    plan: ["Train to Sylhet, Hazrat Shahjalal shrine, evening tea garden walk.", "Ratargul swamp forest by boat, Jaflong and Dawki river.", "Srimangal tea estates, Lawachara national park, seven-layer tea.", "Train back to Dhaka."],
  },
  {
    slug: "bisnakandi-and-sada-pathor-day-trek-tour", title: "Bisnakandi & Sada Pathor Day Trek", division: "Sylhet", category: "Adventure", location: "Companiganj, Sylhet",
    description: "A short, scenic adventure to the white-stone rivers of Bholaganj and the layered hills of Bisnakandi on the Indian border.",
    price: 6500, days: 3, startDate: "2027-02-05", departure: "Dhaka (Kamalapur)", maxGuest: 20, minAge: 10, rating: 4.5, reviews: 87,
    images: [photo(PHOTOS.thailand, 1400), photo(PHOTOS.greenHills), photo(PHOTOS.waterfall)],
    included: [...standardIncluded, "Local boat to Bisnakandi"], excluded: standardExcluded, amenities: ["City hotel", "Breakfast"],
    plan: ["Overnight train to Sylhet.", "Boat to Bisnakandi, afternoon at Sada Pathor in Bholaganj.", "Morning city tour, train to Dhaka."],
  },
  {
    slug: "kuakata-sunrise-and-sunset-beach-tour", title: "Kuakata Sunrise & Sunset Beach", division: "Barishal", category: "Beach & Island", location: "Kuakata, Patuakhali",
    description: "The rare beach where you see both sunrise and sunset over the sea — plus Rakhine villages, Gangamati forest and fresh fish markets.",
    price: 9200, days: 3, startDate: "2027-01-22", departure: "Dhaka (Sadarghat launch)", maxGuest: 30, minAge: 3, rating: 4.6, reviews: 119,
    images: [photo(PHOTOS.sunsetBeach, 1400), photo(PHOTOS.lakeBoat), photo(PHOTOS.tropicalBeach)],
    included: [...standardIncluded, "Overnight launch cabin", "Motorbike beach tour"], excluded: standardExcluded, amenities: ["Beach hotel", "Restaurant"],
    plan: ["Overnight luxury launch from Sadarghat to Patuakhali.", "Arrive Kuakata, Rakhine village, sunset at the zero point.", "Sunrise at Gangamati, Lebur Char and Kuakata fish market, return launch."],
  },
  {
    slug: "northern-heritage-paharpur-and-mahasthangarh-tour", title: "Northern Heritage: Paharpur & Mahasthangarh", division: "Rajshahi", category: "Cultural & Heritage", location: "Rajshahi & Bogura",
    description: "UNESCO-listed Paharpur Buddhist Vihara, the 2,000-year-old ruins of Mahasthangarh and Puthia's terracotta temples.",
    price: 10800, days: 4, startDate: "2027-02-12", departure: "Dhaka (Gabtoli)", maxGuest: 22, minAge: 8, rating: 4.7, reviews: 76,
    images: [photo(PHOTOS.tajMahal, 1400), photo(PHOTOS.rome), photo(PHOTOS.travelFlatlay)],
    included: [...standardIncluded, "Museum and site entry tickets", "Historian guide"], excluded: standardExcluded, amenities: ["City hotel", "Wi-Fi", "Restaurant"],
    plan: ["Drive to Bogura, afternoon at Mahasthangarh and its museum.", "Paharpur Somapura Mahavihara, continue to Rajshahi.", "Puthia temple complex, Varendra Research Museum, Padma riverside.", "Return to Dhaka."],
  },
  {
    slug: "old-dhaka-and-sonargaon-heritage-day-tour", title: "Old Dhaka & Sonargaon Heritage Day", division: "Dhaka", category: "Cultural & Heritage", location: "Old Dhaka & Sonargaon",
    description: "Lalbagh Fort, Ahsan Manzil, Armenian Church and a rickshaw ride through Old Dhaka, then the folk-art museum at Panam City, Sonargaon.",
    price: 3500, days: 1, startDate: "2026-12-04", departure: "Dhaka (Gulshan pickup)", maxGuest: 18, minAge: 0, rating: 4.6, reviews: 164,
    images: [photo(PHOTOS.travelFlatlay, 1400), photo(PHOTOS.tajMahal), photo(PHOTOS.rome)],
    included: ["AC microbus", "Lunch at a traditional restaurant", "Entry tickets", "Rickshaw ride", "Professional tour guide"], excluded: ["Personal expenses", "Tips"], amenities: ["Hotel pickup", "Bottled water"],
    plan: ["Morning: Lalbagh Fort, Star Mosque and Armenian Church.", "Midday: Ahsan Manzil and a rickshaw ride through Shankhari Bazar, Old Dhaka biryani lunch.", "Afternoon: Panam City and the Folk Art & Crafts Museum in Sonargaon, return by evening."],
  },
  {
    slug: "nijhum-dwip-deer-island-expedition-tour", title: "Nijhum Dwip Deer Island Expedition", division: "Chattogram", category: "Nature & Wildlife", location: "Nijhum Dwip, Noakhali",
    description: "Remote island camping among thousands of spotted deer, migratory birds and quiet mangrove creeks off the Noakhali coast.",
    price: 13400, days: 4, startDate: "2027-01-29", departure: "Dhaka (Sadarghat launch)", maxGuest: 15, minAge: 12, rating: 4.8, reviews: 58,
    images: [photo(PHOTOS.forest, 1400), photo(PHOTOS.coconutBeach), photo(PHOTOS.lakeBoat)],
    included: ["Launch cabin", "Tents and sleeping bags", "All meals", "Local guide", "Trolley and boat transfers"], excluded: standardExcluded, amenities: ["Camping", "Bonfire", "Birdwatching binoculars"],
    plan: ["Overnight launch to Hatiya.", "Cross to Nijhum Dwip, set up camp, evening deer walk in Chowdhury Khal.", "Sunrise birdwatching, Kabirajer Char beach, campfire dinner.", "Return via Hatiya to Dhaka."],
  },
];

export const divisionInfo: Record<DivisionName, { image: string; tagline: string }> = {
  Chattogram: { image: photo(PHOTOS.tropicalBeach, 1200), tagline: "Beaches, islands and the hill tracts" },
  Sylhet: { image: photo(PHOTOS.greenHills, 1200), tagline: "Tea gardens and swamp forests" },
  Khulna: { image: photo(PHOTOS.forest, 1200), tagline: "The Sundarbans mangrove forest" },
  Barishal: { image: photo(PHOTOS.lakeBoat, 1200), tagline: "Rivers, launches and Kuakata beach" },
  Rajshahi: { image: photo(PHOTOS.tajMahal, 1200), tagline: "Ancient viharas and terracotta temples" },
  Dhaka: { image: photo(PHOTOS.travelFlatlay, 1200), tagline: "Mughal forts and old-town lanes" },
};

export const testimonials = [
  { name: "Nusrat Jahan", city: "Dhaka", avatar: "https://randomuser.me/api/portraits/women/65.jpg", rating: 5, tour: "Sajek Valley Cloud Retreat", quote: "Waking up above the clouds was unreal. Everything from the jeep to the cottage was sorted — we just enjoyed it." },
  { name: "Tanvir Ahmed", city: "Chattogram", avatar: "https://randomuser.me/api/portraits/men/75.jpg", rating: 5, tour: "Sundarbans Mangrove Safari", quote: "Our guide spotted fresh tiger pugmarks on day two. The launch was clean, food was great and the team felt like family." },
  { name: "Farhana Rahman", city: "Sylhet", avatar: "https://randomuser.me/api/portraits/women/44.jpg", rating: 4, tour: "Saint Martin's Island Coral Getaway", quote: "Booking took two minutes and the ship tickets were already handled. The barbecue night on the beach was the highlight." },
];
