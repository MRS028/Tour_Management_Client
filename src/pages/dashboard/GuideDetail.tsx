import { useState } from "react";
import { Link, useParams } from "react-router";
import { CalendarDays, Languages, Mail, MapPin, Phone, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProfileHero } from "@/components/dashboard/profile-hero";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Rating } from "@/components/dashboard/rating";
import { guides, type Guide } from "@/data/people";
import { tours } from "@/data/tours";
import { formatDate } from "@/lib/format";

/** Mock rating breakdown derived from the overall score. */
function ratingBreakdown(rating: number) {
  const five = Math.round((rating - 4) * 100);
  const four = Math.round((100 - five) * 0.75);
  const three = Math.round((100 - five - four) * 0.7);
  return [
    { stars: 5, pct: five },
    { stars: 4, pct: four },
    { stars: 3, pct: three },
    { stars: 2, pct: Math.max(0, 100 - five - four - three - 1) },
    { stars: 1, pct: 1 },
  ];
}

export default function GuideDetail() {
  const { id } = useParams();
  const guide = guides.find((g) => g.id === id);
  const [status, setStatus] = useState<Guide["status"] | undefined>(guide?.status);

  if (!guide || !status) {
    return (
      <EmptyState
        title="Guide not found"
        action={
          <Button asChild variant="outline">
            <Link to="/admin/guides">Back to guides</Link>
          </Button>
        }
      />
    );
  }

  const assigned = tours.filter((t) => t.guide === guide.name);

  return (
    <>
      <ProfileHero
        backTo="/admin/guides"
        backLabel="All guides"
        name={guide.name}
        avatar={guide.avatar}
        subtitle={`${guide.specialty} · ${guide.region}`}
        badges={<StatusBadge status={status} />}
        actions={
          <>
            <Select
              value={status}
              onValueChange={(v) => {
                setStatus(v as Guide["status"]);
                toast.success("Availability updated", { description: `${guide.name} is now ${v.toLowerCase()}.` });
              }}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(["Available", "On Tour", "On Leave"] as const).map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => toast.success("Assignment request sent", { description: `${guide.name} will confirm within 24h.` })}>
              Assign to tour
            </Button>
          </>
        }
        stats={[
          { label: "Tours led", value: guide.toursLed },
          { label: "Experience", value: `${guide.experienceYears} years` },
          { label: "Languages", value: guide.languages.length },
          { label: "Rating", value: <Rating value={guide.rating} /> },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card className="rounded-2xl shadow-none">
            <CardHeader>
              <CardTitle>Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {[
                { icon: Mail, value: guide.email },
                { icon: Phone, value: guide.phone },
                { icon: MapPin, value: guide.region },
              ].map((row) => (
                <div key={row.value} className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <row.icon className="size-4" />
                  </span>
                  {row.value}
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-1.5 pt-2">
                <Languages className="size-4 text-muted-foreground" />
                {guide.languages.map((l) => (
                  <Badge key={l} variant="secondary" className="font-normal">
                    {l}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-none">
            <CardHeader>
              <CardTitle>Guest ratings</CardTitle>
              <CardDescription>Based on post-trip surveys</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {ratingBreakdown(guide.rating).map((r) => (
                <div key={r.stars} className="flex items-center gap-3 text-sm">
                  <span className="w-10 text-muted-foreground">{r.stars} star</span>
                  <Progress value={r.pct} className="h-2" />
                  <span className="tabular w-9 text-right text-muted-foreground">{r.pct}%</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-2xl shadow-none lg:col-span-2">
          <CardHeader>
            <CardTitle>Assigned tours</CardTitle>
            <CardDescription>{assigned.length} tours in the catalog</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {assigned.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No tours assigned yet.</p>}
            {assigned.map((t) => (
              <div key={t.id} className="flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center">
                <img src={t.image} alt="" className="h-20 w-full rounded-lg object-cover sm:w-28" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{t.name}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" /> {t.destination}
                    </span>
                    <span className="flex items-center gap-1">
                      <CalendarDays className="size-3" /> {formatDate(t.startDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="size-3" /> {t.seatsBooked}/{t.seatsTotal} travelers
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
