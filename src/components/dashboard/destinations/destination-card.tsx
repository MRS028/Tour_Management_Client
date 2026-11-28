import { Compass, MapPin, Pencil, Star, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Destination } from "@/data/destinations";

interface DestinationCardProps {
  destination: Destination;
  onEdit: () => void;
  onDelete: () => void;
}

/** Image-led destination card for the gallery. */
export function DestinationCard({ destination: d, onEdit, onDelete }: DestinationCardProps) {
  return (
    <Card className="group gap-0 overflow-hidden rounded-2xl py-0 shadow-none transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img src={d.image} alt={d.name} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          {d.featured ? (
            <Badge className="rounded-full border-0 bg-white/90 text-slate-900">Featured</Badge>
          ) : (
            <span />
          )}
          <div className="flex gap-1.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon-sm" variant="secondary" className="bg-white/90 text-slate-900 hover:bg-white" onClick={onEdit} aria-label={`Edit ${d.name}`}>
                  <Pencil />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon-sm" variant="secondary" className="bg-white/90 text-rose-600 hover:bg-white" onClick={onDelete} aria-label={`Delete ${d.name}`}>
                  <Trash2 />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete</TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <h3 className="text-xl font-semibold tracking-tight">{d.name}</h3>
          <div className="mt-0.5 flex items-center gap-1 text-sm text-white/80">
            <MapPin className="size-3.5" /> {d.country}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="line-clamp-2 text-sm text-muted-foreground">{d.description}</p>
        <div className="mt-4 flex items-center justify-between border-t pt-3 text-sm">
          <span className="flex items-center gap-1.5 font-medium">
            <Compass className="size-4 text-primary" />
            {d.tours} {d.tours === 1 ? "tour" : "tours"} available
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <Star className="size-3.5 fill-warning text-warning" /> {d.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </Card>
  );
}
