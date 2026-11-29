import { Link } from "react-router";
import { CalendarDays, CreditCard, ExternalLink, MapPin, Phone, Users } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/dashboard/booking-status";
import { NEXT_STATUSES, type BookingRow } from "./booking-columns";
import type { BookingStatus, User } from "@/types/api";
import { formatBDT, formatDate, initials } from "@/lib/format";
import { tourImage } from "@/lib/tour";
import { InvoiceButton } from "@/components/invoice-button";
import { RefundSection } from "./refund-section";
import { CoTravelerList } from "@/components/co-traveler-list";

interface Props {
  row: BookingRow | null;
  onOpenChange: (open: boolean) => void;
  onSetStatus: (row: BookingRow, status: BookingStatus) => void;
}

export function BookingDetailsSheet({ row, onOpenChange, onSetStatus }: Props) {
  const b = row?.raw;
  const user = (b && typeof b.user === "object" ? b.user : null) as Pick<User, "name" | "email" | "phone" | "address" | "picture"> | null;
  const next = row ? NEXT_STATUSES[row.status] : [];

  return (
    <Sheet open={!!row} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        {row && b && (
          <>
            <SheetHeader className="border-b">
              <div className="flex items-center gap-2">
                <BookingStatusBadge status={row.status} />
                <PaymentStatusBadge status={b.payment?.status} />
              </div>
              <SheetTitle className="text-xl">Booking {row.ref}</SheetTitle>
              <SheetDescription>Booked on {formatDate(b.createdAt)}</SheetDescription>
            </SheetHeader>

            <div className="space-y-6 p-4">
              <section className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar className="size-11">
                    <AvatarImage src={user?.picture} alt="" />
                    <AvatarFallback>{initials(row.customer)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="font-medium">{row.customer}</div>
                    <div className="truncate text-sm text-muted-foreground">{row.customerEmail}</div>
                  </div>
                </div>
                {(user?.phone || user?.address) && (
                  <div className="space-y-1 rounded-xl bg-muted/50 p-3 text-sm">
                    {user?.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="size-3.5 text-muted-foreground" /> {user.phone}
                      </div>
                    )}
                    {user?.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 size-3.5 text-muted-foreground" /> {user.address}
                      </div>
                    )}
                  </div>
                )}
              </section>

              {b.tour && (
                <section className="overflow-hidden rounded-xl border">
                  <img src={tourImage({ thumbnail: b.tour.thumbnail, images: [] })} alt="" className="aspect-[3/1] w-full bg-muted object-cover" />
                  <div className="space-y-2 p-3">
                    <Link to={`/tours/${b.tour.slug}`} target="_blank" className="flex items-center gap-1 font-medium hover:text-primary">
                      {b.tour.title} <ExternalLink className="size-3.5" />
                    </Link>
                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" /> {b.tour.startDate ? formatDate(b.tour.startDate) : "Flexible"}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="size-3.5" /> {b.guestCount} traveler{b.guestCount > 1 && "s"}
                      </span>
                    </div>
                  </div>
                </section>
              )}

              {!!b.coTravelers?.length && (
                <section className="space-y-2">
                  <h4 className="text-sm font-medium">Travelling with {row.customer.split(" ")[0]}</h4>
                  <CoTravelerList travelers={b.coTravelers} showContact className="rounded-xl bg-muted/50 p-3" />
                </section>
              )}

              <section className="space-y-2 text-sm">
                <h4 className="font-medium">Payment</h4>
                <div className="flex justify-between text-muted-foreground">
                  <span>
                    {formatBDT(b.tour?.costFrom ?? 0)} × {b.guestCount}
                  </span>
                  <span className="tabular">{formatBDT(b.payment?.originalAmount ?? row.amount)}</span>
                </div>
                {b.payment?.transactionId && (
                  <div className="flex justify-between text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CreditCard className="size-3.5" /> Transaction
                    </span>
                    <span className="font-mono text-xs">{b.payment.transactionId}</span>
                  </div>
                )}
                {!!b.payment?.discount && (
                  <div className="flex justify-between text-success">
                    <span>Promo {b.payment.couponCode}</span>
                    <span className="tabular">− {formatBDT(b.payment.discount)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="tabular">{formatBDT(row.amount)}</span>
                </div>
                {b.payment?.status === "paid" && <InvoiceButton bookingId={b._id} label="Download invoice" />}
                <RefundSection booking={b} />
              </section>
            </div>

            {next.length > 0 && (
              <SheetFooter className="mt-auto flex-row border-t">
                {next.map((s) => (
                  <Button key={s} className="flex-1 capitalize" variant={s === "cancelled" ? "outline" : "default"} onClick={() => onSetStatus(row, s)}>
                    {s === "cancelled" ? "Cancel booking" : `Mark ${s}`}
                  </Button>
                ))}
              </SheetFooter>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
