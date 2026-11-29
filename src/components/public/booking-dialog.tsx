import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PublicTour } from "@/data/public-tours";
import { formatBDT, formatDate } from "@/lib/format";

// same phone rule as the backend user validation
const bookingSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.email("Enter a valid email address"),
  phone: z.string().trim().regex(/^(\+8801\d{9}|01\d{9})$/, "Use a Bangladesh number: 01XXXXXXXXX or +8801XXXXXXXXX"),
  note: z.string().max(300).optional(),
});

type BookingValues = z.infer<typeof bookingSchema>;

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tour: PublicTour;
  date: string;
  travelers: number;
  total: number;
}

/** Traveler details step; shows a confirmation screen on success. */
export function BookingDialog({ open, onOpenChange, tour, date, travelers, total }: BookingDialogProps) {
  const [reference, setReference] = useState<string | null>(null);
  const form = useForm<BookingValues>({ resolver: zodResolver(bookingSchema), defaultValues: { name: "", email: "", phone: "", note: "" } });

  useEffect(() => {
    if (open) setReference(null);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-lg">
        {reference ? (
          <div className="py-4 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="size-7" />
            </span>
            <DialogHeader className="mt-4 items-center text-center">
              <DialogTitle className="text-xl">Booking request received!</DialogTitle>
              <DialogDescription>
                Reference <span className="font-mono font-medium text-foreground">{reference}</span>. We'll email you a secure payment link for{" "}
                <span className="font-medium text-foreground">{formatBDT(total)}</span>.
              </DialogDescription>
            </DialogHeader>
            <Button className="mt-6" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Complete your booking</DialogTitle>
              <DialogDescription>
                {tour.title} · {formatDate(date)} · {travelers} traveler{travelers > 1 && "s"}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form
                id="booking-form"
                className="grid items-start gap-4 sm:grid-cols-2"
                onSubmit={form.handleSubmit(() => {
                  setReference(`TP-${Date.now().toString().slice(-6)}`);
                  form.reset();
                })}
              >
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Full name</FormLabel>
                    <FormControl><Input autoComplete="name" placeholder="As on your NID or passport" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input type="email" autoComplete="email" placeholder="you@example.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl><Input type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="note" render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Special requests (optional)</FormLabel>
                    <FormControl><Textarea rows={3} className="resize-none" placeholder="Dietary needs, room preferences…" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </form>
            </Form>
            <div className="flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3 text-sm">
              <span className="text-muted-foreground">Total to pay</span>
              <span className="tabular text-lg font-semibold">{formatBDT(total)}</span>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Back
              </Button>
              <Button type="submit" form="booking-form">
                Confirm booking
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
