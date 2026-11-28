import { CalendarDays, Clock, MapPin, Star, UserRound, Users } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { bookings } from "@/data/bookings";
import type { Tour } from "@/data/tours";
import { formatCurrency, formatDate } from "@/lib/format";

interface TourDetailsSheetProps {
  tour: Tour | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (tour: Tour) => void;
}

export function TourDetailsSheet({ tour, onOpenChange, onEdit }: TourDetailsSheetProps) {
  const tourBookings = tour ? bookings.filter((b) => b.tourId === tour.id) : [];
  const revenue = tourBookings.filter((b) => b.paymentStatus === "Paid").reduce((s, b) => s + b.amount, 0);

  return (
    <Sheet open={!!tour} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        {tour && (
          <>
            <img src={tour.image} alt={tour.name} className="aspect-[16/9] w-full object-cover" />
            <SheetHeader className="pb-2">
              <div className="flex items-center gap-2">
                <StatusBadge status={tour.status} />
                <span className="text-xs text-muted-foreground">{tour.id}</span>
              </div>
              <SheetTitle className="text-xl">{tour.name}</SheetTitle>
              <SheetDescription className="flex items-center gap-1">
                <MapPin className="size-3.5" /> {tour.destination}, {tour.country} · {tour.category}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-5 px-4 pb-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Clock, label: "Duration", value: `${tour.durationDays} days` },
                  { icon: CalendarDays, label: "Departs", value: formatDate(tour.startDate) },
                  { icon: UserRound, label: "Guide", value: tour.guide },
                  { icon: Star, label: "Rating", value: tour.reviews ? `${tour.rating} (${tour.reviews})` : "No reviews" },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border p-3">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <item.icon className="size-3.5" /> {item.label}
                    </div>
                    <div className="mt-1 truncate text-sm font-medium">{item.value}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 rounded-xl bg-muted/50 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Users className="size-4" /> Seats booked
                  </span>
                  <span className="tabular font-medium">
                    {tour.seatsBooked} / {tour.seatsTotal}
                  </span>
                </div>
                <Progress value={(tour.seatsBooked / tour.seatsTotal) * 100} className="h-2" />
              </div>

              <Separator />

              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="tabular text-lg font-semibold">{formatCurrency(tour.price)}</div>
                  <div className="text-xs text-muted-foreground">Per person</div>
                </div>
                <div>
                  <div className="tabular text-lg font-semibold">{tourBookings.length}</div>
                  <div className="text-xs text-muted-foreground">Bookings</div>
                </div>
                <div>
                  <div className="tabular text-lg font-semibold">{formatCurrency(revenue)}</div>
                  <div className="text-xs text-muted-foreground">Revenue</div>
                </div>
              </div>
            </div>

            <SheetFooter className="mt-auto flex-row border-t">
              <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
                Close
              </Button>
              <Button className="flex-1" onClick={() => onEdit(tour)}>
                Edit tour
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
