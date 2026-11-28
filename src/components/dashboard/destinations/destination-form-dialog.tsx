import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Destination } from "@/data/destinations";

const REGIONS = ["Asia", "Europe", "Middle East", "Indian Ocean"] as const;

const destinationSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(50),
  country: z.string().trim().min(2, "Enter a country"),
  region: z.enum(REGIONS, { message: "Choose a region" }),
  image: z.url("Enter a valid image URL").or(z.literal("")),
  description: z.string().trim().min(10, "Write at least 10 characters").max(240, "Keep it under 240 characters"),
  featured: z.boolean(),
});

export type DestinationFormValues = z.infer<typeof destinationSchema>;

interface DestinationFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  destination?: Destination;
  onSubmit: (values: DestinationFormValues) => void;
}

const blank: Partial<DestinationFormValues> = { name: "", country: "", image: "", description: "", featured: false };

export function DestinationFormDialog({ open, onOpenChange, destination, onSubmit }: DestinationFormDialogProps) {
  const form = useForm<DestinationFormValues>({ resolver: zodResolver(destinationSchema), defaultValues: blank });

  useEffect(() => {
    if (!open) return;
    form.reset(
      destination
        ? {
            name: destination.name,
            country: destination.country,
            region: destination.region,
            image: destination.image,
            description: destination.description,
            featured: !!destination.featured,
          }
        : blank,
    );
  }, [open, destination, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{destination ? "Edit destination" : "Add destination"}</DialogTitle>
          <DialogDescription>Destinations group your tours and appear on the public site.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form id="destination-form" onSubmit={form.handleSubmit(onSubmit)} className="grid items-start gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Santorini" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <FormControl>
                    <Input placeholder="Greece" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="region"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Region</FormLabel>
                  <Select value={field.value ?? ""} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {REGIONS.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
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
              name="image"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Cover image URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://…" {...field} />
                  </FormControl>
                  <FormDescription>Leave empty to use a default travel photo.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Short description</FormLabel>
                  <FormControl>
                    <Textarea rows={3} className="resize-none" placeholder="What travelers love about it" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="featured"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-xl border p-3 sm:col-span-2">
                  <div className="space-y-0.5">
                    <FormLabel>Featured destination</FormLabel>
                    <FormDescription>Highlight it on the home page.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="destination-form">
            {destination ? "Save changes" : "Add destination"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
