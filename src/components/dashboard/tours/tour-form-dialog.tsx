import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/dashboard/date-picker";
import { destinations } from "@/data/destinations";
import { TOUR_CATEGORIES, TOUR_STATUSES, type Tour } from "@/data/tours";

const tourSchema = z.object({
  name: z.string().trim().min(3, "Tour name must be at least 3 characters").max(80),
  destination: z.string().min(1, "Choose a destination"),
  category: z.enum(TOUR_CATEGORIES, { message: "Choose a category" }),
  status: z.enum(TOUR_STATUSES),
  price: z.number({ message: "Enter a price" }).positive("Price must be more than 0"),
  durationDays: z.number({ message: "Enter a duration" }).int().min(1, "At least 1 day").max(60),
  seatsTotal: z.number({ message: "Enter seats" }).int().min(1, "At least 1 seat").max(200),
  startDate: z.date({ message: "Pick a start date" }),
  description: z.string().max(500, "Keep it under 500 characters").optional(),
});

export type TourFormValues = z.infer<typeof tourSchema>;

interface TourFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tour?: Tour;
  onSubmit: (values: TourFormValues) => void;
}

const emptyValues: Partial<TourFormValues> = {
  name: "",
  destination: "",
  status: "Draft",
  description: "",
};

/** Create / edit tour dialog with React Hook Form + Zod validation. */
export function TourFormDialog({ open, onOpenChange, tour, onSubmit }: TourFormDialogProps) {
  const form = useForm<TourFormValues>({
    resolver: zodResolver(tourSchema),
    defaultValues: emptyValues,
  });

  // load the selected tour (or a blank form) every time the dialog opens
  useEffect(() => {
    if (!open) return;
    form.reset(
      tour
        ? {
            name: tour.name,
            destination: tour.destination,
            category: tour.category,
            status: tour.status,
            price: tour.price,
            durationDays: tour.durationDays,
            seatsTotal: tour.seatsTotal,
            startDate: new Date(tour.startDate),
            description: "",
          }
        : emptyValues,
    );
  }, [open, tour, form]);

  const numberField = (onChange: (v: number | undefined) => void) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange(e.target.value === "" ? undefined : e.target.valueAsNumber);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{tour ? "Edit tour" : "Create a new tour"}</DialogTitle>
          <DialogDescription>
            {tour ? "Update the package details below." : "Add a new package to your catalog. You can publish it later."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form id="tour-form" onSubmit={form.handleSubmit(onSubmit)} className="grid items-start gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Tour name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Santorini Sunset Escape" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select destination" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {destinations.map((d) => (
                        <SelectItem key={d.id} value={d.name}>
                          {d.name}, {d.country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select value={field.value ?? ""} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {TOUR_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price per person (USD)</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} placeholder="1490" value={field.value ?? ""} onChange={numberField(field.onChange)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="durationDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (days)</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} placeholder="7" value={field.value ?? ""} onChange={numberField(field.onChange)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="seatsTotal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total seats</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} placeholder="20" value={field.value ?? ""} onChange={numberField(field.onChange)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="startDate"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Start date</FormLabel>
                  <FormControl>
                    <DatePicker value={field.value} onChange={field.onChange} invalid={!!fieldState.error} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {TOUR_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="What makes this tour special?" className="resize-none" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="tour-form">
            {tour ? "Save changes" : "Create tour"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
