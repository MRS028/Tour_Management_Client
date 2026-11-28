import { CalendarDays, CreditCard, MapPin, Users } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { Booking, BookingStatus } from "@/data/bookings";
import { tours } from "@/data/tours";
import { formatCurrency, formatDate, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

interface BookingDetailsSheetProps {
  booking: Booking | null;
  onOpenChange: (open: boolean) => void;
  onSetStatus: (b: Booking, status: BookingStatus) => void;
}

export function BookingDetailsSheet({ booking, onOpenChange, onSetStatus }: BookingDetailsSheetProps) {
  const tour = booking ? tours.find((t) => t.id === booking.tourId) : undefined;
  const pricePerPerson = booking ? booking.amount / booking.travelers : 0;
  const taxes = booking ? Math.round(booking.amount * 0.08) : 0;

  const timeline = booking
    ? [
        { label: "Booking created", date: booking.bookedAt, done: true },
        { label: "Payment " + booking.paymentStatus.toLowerCase(), date: booking.bookedAt, done: booking.paymentStatus === "Paid" },
        { label: booking.status === "Cancelled" ? "Booking cancelled" : "Booking confirmed", date: booking.bookedAt, done: booking.status !== "Pending" },
        { label: "Trip departs", date: booking.travelDate, done: booking.status === "Completed" },
      ]
    : [];

  return (
    <Sheet open={!!booking} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        {booking && (
          <>
            <SheetHeader className="border-b">
              <div className="flex items-center gap-2">
                <StatusBadge status={booking.status} />
                <StatusBadge status={booking.paymentStatus} dot={false} />
              </div>
              <SheetTitle className="text-xl">Booking {booking.id}</SheetTitle>
              <SheetDescription>Booked on {formatDate(booking.bookedAt)}</SheetDescription>
            </SheetHeader>

            <div className="space-y-6 p-4">
              <section className="flex items-center gap-3">
                <Avatar className="size-11">
                  <AvatarImage src={booking.customerAvatar} alt="" />
                  <AvatarFallback>{initials(booking.customer)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="font-medium">{booking.customer}</div>
                  <div className="truncate text-sm text-muted-foreground">{booking.customerEmail}</div>
                </div>
              </section>

              <section className="overflow-hidden rounded-xl border">
                {tour && <img src={tour.image} alt="" className="aspect-[3/1] w-full object-cover" />}
                <div className="space-y-2 p-3">
                  <div className="font-medium">{booking.tour}</div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-3.5" /> {booking.destination}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" /> {formatDate(booking.travelDate)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="size-3.5" /> {booking.travelers} traveler{booking.travelers > 1 && "s"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CreditCard className="size-3.5" /> {booking.paymentMethod}
                    </span>
                  </div>
                </div>
              </section>

              <section className="space-y-2 text-sm">
                <h4 className="font-medium">Payment summary</h4>
                <div className="flex justify-between text-muted-foreground">
                  <span>
                    {formatCurrency(pricePerPerson)} × {booking.travelers}
                  </span>
                  <span className="tabular">{formatCurrency(booking.amount - taxes)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Taxes & fees</span>
                  <span className="tabular">{formatCurrency(taxes)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="tabular">{formatCurrency(booking.amount)}</span>
                </div>
              </section>

              <section>
                <h4 className="mb-3 text-sm font-medium">Timeline</h4>
                <ol className="relative space-y-4 border-l pl-5">
                  {timeline.map((step) => (
                    <li key={step.label} className="relative">
                      <span
                        className={cn(
                          "absolute top-1 -left-[25px] size-2.5 rounded-full ring-4 ring-background",
                          step.done ? "bg-primary" : "bg-muted-foreground/30",
                        )}
                      />
                      <div className={cn("text-sm", step.done ? "font-medium" : "text-muted-foreground")}>{step.label}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(step.date)}</div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <SheetFooter className="mt-auto flex-row border-t">
              <Button
                variant="outline"
                className="flex-1"
                disabled={booking.status === "Cancelled" || booking.status === "Completed"}
                onClick={() => onSetStatus(booking, "Cancelled")}
              >
                Cancel booking
              </Button>
              <Button
                className="flex-1"
                disabled={booking.status !== "Pending"}
                onClick={() => onSetStatus(booking, "Confirmed")}
              >
                Confirm booking
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
