import { photo, PHOTOS } from "./images";

export interface Destination {
  id: string;
  name: string;
  country: string;
  region: "Asia" | "Europe" | "Middle East" | "Indian Ocean";
  tours: number;
  description: string;
  image: string;
  rating: number;
  featured?: boolean;
}

export const destinations: Destination[] = [
  { id: "dst-santorini", name: "Santorini", country: "Greece", region: "Europe", tours: 8, rating: 4.9, featured: true, image: photo(PHOTOS.santorini, 1000), description: "Whitewashed cliffside villages, volcanic beaches and the Aegean's most famous sunsets." },
  { id: "dst-bali", name: "Bali", country: "Indonesia", region: "Asia", tours: 12, rating: 4.8, featured: true, image: photo(PHOTOS.bali, 1000), description: "Rice terraces, temple ceremonies and wellness retreats surrounded by jungle." },
  { id: "dst-kyoto", name: "Tokyo & Kyoto", country: "Japan", region: "Asia", tours: 9, rating: 4.9, image: photo(PHOTOS.tokyo, 1000), description: "Neon nights in Tokyo paired with quiet shrines and tea houses in Kyoto." },
  { id: "dst-maldives", name: "Maldives", country: "Maldives", region: "Indian Ocean", tours: 6, rating: 4.9, featured: true, image: photo(PHOTOS.maldives, 1000), description: "Overwater villas, coral reefs and lagoons in every shade of turquoise." },
  { id: "dst-swiss", name: "Swiss Alps", country: "Switzerland", region: "Europe", tours: 7, rating: 4.7, image: photo(PHOTOS.alpineRange, 1000), description: "Scenic rail journeys, glacier hikes and alpine villages above the clouds." },
  { id: "dst-paris", name: "Paris", country: "France", region: "Europe", tours: 10, rating: 4.6, image: photo(PHOTOS.paris, 1000), description: "Museums, cafés and riverside walks through the city of light." },
  { id: "dst-dubai", name: "Dubai", country: "UAE", region: "Middle East", tours: 5, rating: 4.5, image: photo(PHOTOS.dubai, 1000), description: "Desert safaris, skyline dinners and some of the world's most iconic architecture." },
  { id: "dst-venice", name: "Venice", country: "Italy", region: "Europe", tours: 4, rating: 4.6, image: photo(PHOTOS.venice, 1000), description: "Gondola rides along historic canals and hidden piazzas." },
  { id: "dst-thailand", name: "Phuket & Krabi", country: "Thailand", region: "Asia", tours: 8, rating: 4.7, image: photo(PHOTOS.thailand, 1000), description: "Limestone islands, island-hopping boats and vibrant night markets." },
  { id: "dst-rome", name: "Rome", country: "Italy", region: "Europe", tours: 6, rating: 4.7, image: photo(PHOTOS.rome, 1000), description: "Ancient ruins, Renaissance art and long Italian dinners." },
  { id: "dst-agra", name: "Agra & Jaipur", country: "India", region: "Asia", tours: 5, rating: 4.6, image: photo(PHOTOS.tajMahal, 1000), description: "The Taj Mahal at sunrise and the pink palaces of Rajasthan." },
  { id: "dst-london", name: "London", country: "United Kingdom", region: "Europe", tours: 7, rating: 4.5, image: photo(PHOTOS.london, 1000), description: "Royal landmarks, West End shows and markets on every corner." },
];
