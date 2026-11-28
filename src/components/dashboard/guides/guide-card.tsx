import { Link } from "react-router";
import { Briefcase, Compass, Languages, MapPin } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Rating } from "@/components/dashboard/rating";
import type { Guide } from "@/data/people";
import { initials } from "@/lib/format";

export function GuideCard({ guide: g }: { guide: Guide }) {
  return (
    <Card className="group gap-0 rounded-2xl p-5 shadow-none transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
      <div className="flex items-start justify-between">
        <Avatar className="size-14">
          <AvatarImage src={g.avatar} alt={g.name} />
          <AvatarFallback>{initials(g.name)}</AvatarFallback>
        </Avatar>
        <StatusBadge status={g.status} />
      </div>
      <Link to={g.id} className="mt-4 font-semibold hover:text-primary after:absolute after:inset-0">
        {g.name}
      </Link>
      <div className="text-sm text-muted-foreground">{g.specialty}</div>
      <Rating value={g.rating} className="mt-2" />

      <div className="mt-4 space-y-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <MapPin className="size-3.5" /> {g.region}
        </div>
        <div className="flex items-center gap-2">
          <Briefcase className="size-3.5" /> {g.experienceYears} years experience
        </div>
        <div className="flex items-center gap-2">
          <Compass className="size-3.5" /> {g.toursLed} tours led
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t pt-4">
        <Languages className="size-3.5 text-muted-foreground" />
        {g.languages.map((l) => (
          <Badge key={l} variant="secondary" className="rounded-md font-normal">
            {l}
          </Badge>
        ))}
      </div>
    </Card>
  );
}
