import { useState } from "react";
import { BedDouble, Car, Coffee, Dumbbell, MapPin, MoreHorizontal, Plus, Sparkles, Star, Waves, Wifi, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PageHeader } from "@/components/dashboard/page-header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { SearchInput } from "@/components/dashboard/search-input";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { hotels as initialHotels, type Hotel } from "@/data/operations";
import { formatCurrency, formatDate } from "@/lib/format";

const AMENITY: Record<Hotel["amenities"][number], { icon: LucideIcon; label: string }> = {
  wifi: { icon: Wifi, label: "Free Wi-Fi" },
  pool: { icon: Waves, label: "Pool" },
  spa: { icon: Sparkles, label: "Spa" },
  breakfast: { icon: Coffee, label: "Breakfast included" },
  parking: { icon: Car, label: "Parking" },
  gym: { icon: Dumbbell, label: "Fitness center" },
};

function HotelCard({ hotel: h, onToggle }: { hotel: Hotel; onToggle: () => void }) {
  const occupancy = Math.round((h.roomsBooked / h.roomsTotal) * 100);
  return (
    <Card className="group gap-0 overflow-hidden rounded-2xl py-0 shadow-none transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <img src={h.image} alt={h.name} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <StatusBadge status={h.status} className="border-transparent bg-background/90 backdrop-blur" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon-sm" variant="ghost" className="bg-background/80 backdrop-blur hover:bg-background" aria-label="Hotel actions">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => toast.success("Allotment request sent", { description: h.name })}>Request more rooms</DropdownMenuItem>
              <DropdownMenuItem onClick={onToggle}>{h.status === "Active" ? "Pause partnership" : "Resume partnership"}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: h.stars }).map((_, i) => (
            <Star key={i} className="size-3 fill-warning text-warning" />
          ))}
        </div>
        <h3 className="mt-1.5 font-semibold">{h.name}</h3>
        <div className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5" /> {h.destination}, {h.country}
        </div>

        <div className="mt-3 flex gap-1.5">
          {h.amenities.map((a) => {
            const { icon: Icon, label } = AMENITY[a];
            return (
              <Tooltip key={a}>
                <TooltipTrigger asChild>
                  <span className="flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <Icon className="size-3.5" />
                  </span>
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="flex items-center gap-1 text-muted-foreground">
              <BedDouble className="size-3.5" /> Allotment
            </span>
            <span className="font-medium">
              {h.roomsBooked}/{h.roomsTotal} rooms · {occupancy}%
            </span>
          </div>
          <Progress value={occupancy} className="h-1.5" />
        </div>

        <div className="mt-4 flex items-end justify-between border-t pt-3">
          <div>
            <span className="tabular text-lg font-semibold">{formatCurrency(h.pricePerNight)}</span>
            <span className="text-xs text-muted-foreground"> /night</span>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            <div className="flex items-center justify-end gap-1 font-medium text-foreground">
              <Star className="size-3 fill-warning text-warning" /> {h.rating} ({h.reviews.toLocaleString()})
            </div>
            Contract to {formatDate(h.contractEnds)}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function Hotels() {
  const [items, setItems] = useState(initialHotels);
  const [query, setQuery] = useState("");
  const [stars, setStars] = useState("all");
  const [destination, setDestination] = useState("all");

  const filtered = items
    .filter((h) => stars === "all" || h.stars === Number(stars))
    .filter((h) => destination === "all" || h.destination === destination)
    .filter((h) => !query.trim() || `${h.name} ${h.destination}`.toLowerCase().includes(query.trim().toLowerCase()));

  const toggle = (h: Hotel) => {
    const status = h.status === "Active" ? "Paused" : "Active";
    setItems((prev) => prev.map((x) => (x.id === h.id ? { ...x, status } : x)));
    toast.success(`${h.name} ${status === "Paused" ? "paused" : "resumed"}`);
  };

  return (
    <>
      <DemoBanner feature="Hotel partner management" />
      <PageHeader
        title="Hotels & Accommodation"
        description={`${items.length} partner properties · ${items.reduce((s, h) => s + h.roomsTotal, 0)} contracted rooms`}
        actions={
          <Button onClick={() => toast.info("Partner onboarding link copied", { description: "Send it to the hotel's sales team." })}>
            <Plus /> Add partner hotel
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={stars} onValueChange={setStars}>
          <TabsList>
            <TabsTrigger value="all" className="px-3">All</TabsTrigger>
            <TabsTrigger value="5" className="px-3">5 star</TabsTrigger>
            <TabsTrigger value="4" className="px-3">4 star</TabsTrigger>
            <TabsTrigger value="3" className="px-3">3 star</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchInput value={query} onChange={setQuery} placeholder="Search hotels" />
          <Select value={destination} onValueChange={setDestination}>
            <SelectTrigger className="w-full bg-card sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All destinations</SelectItem>
              {Array.from(new Set(items.map((h) => h.destination))).map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No hotels found" />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((h) => (
            <HotelCard key={h.id} hotel={h} onToggle={() => toggle(h)} />
          ))}
        </div>
      )}
    </>
  );
}
