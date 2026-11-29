import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/dashboard/date-picker";
import { ImagePicker } from "@/components/dashboard/image-picker";
import { useCreateTour, useTourTypes, useUpdateTour, type TourInput } from "@/api/tours";
import { useDivisions } from "@/api/divisions";
import { errorMessage } from "@/lib/api";
import type { Tour } from "@/types/api";

const optionalNumber = z.number().int().min(0).optional();

const tourSchema = z
  .object({
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
    division: z.string().min(1, "Choose a division"),
    tourType: z.string().min(1, "Choose a tour type"),
    costFrom: z.number({ message: "Enter a price" }).positive("Price must be more than 0"),
    maxGuest: optionalNumber,
    minAge: optionalNumber,
    startDate: z.date().optional(),
    endDate: z.date().optional(),
    location: z.string().trim().max(120).optional(),
    departureLocation: z.string().trim().max(120).optional(),
    arrivalLocation: z.string().trim().max(120).optional(),
    description: z.string().trim().max(2000).optional(),
    included: z.string().optional(),
    excluded: z.string().optional(),
    amenities: z.string().optional(),
    tourPlan: z.string().optional(),
  })
  .refine((v) => !v.startDate || !v.endDate || v.endDate >= v.startDate, { path: ["endDate"], message: "End date must be after the start date" });

type TourFormValues = z.infer<typeof tourSchema>;

/** "a, b\nc" → ["a","b","c"] */
const toList = (text?: string) =>
  (text ?? "")
    .split(/\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
/** itinerary: one day per line */
const toLines = (text?: string) =>
  (text ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
const isoDay = (d?: Date) => (d ? new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString() : undefined);

interface TourFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tour?: Tour;
}

/** Create / edit a tour against POST /tour/create and PATCH /tour/:id (multipart). */
export function TourFormDialog({ open, onOpenChange, tour }: TourFormDialogProps) {
  const { data: divisions } = useDivisions();
  const { data: tourTypes } = useTourTypes();
  const create = useCreateTour();
  const update = useUpdateTour();
  const [files, setFiles] = useState<File[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [imageError, setImageError] = useState("");

  const form = useForm<TourFormValues>({ resolver: zodResolver(tourSchema), defaultValues: { title: "", division: "", tourType: "" } });

  useEffect(() => {
    if (!open) return;
    setFiles([]);
    setRemoved([]);
    setImageError("");
    form.reset(
      tour
        ? {
            title: tour.title,
            division: tour.division?._id ?? "",
            tourType: tour.tourType?._id ?? "",
            costFrom: tour.costFrom,
            maxGuest: tour.maxGuest,
            minAge: tour.minAge,
            startDate: tour.startDate ? new Date(tour.startDate) : undefined,
            endDate: tour.endDate ? new Date(tour.endDate) : undefined,
            location: tour.location ?? "",
            departureLocation: tour.departureLocation ?? "",
            arrivalLocation: tour.arrivalLocation ?? "",
            description: tour.description ?? "",
            included: tour.included?.join("\n") ?? "",
            excluded: tour.excluded?.join("\n") ?? "",
            amenities: tour.amenities?.join(", ") ?? "",
            tourPlan: tour.tourPlan?.join("\n") ?? "",
          }
        : { title: "", division: "", tourType: "", location: "", departureLocation: "", arrivalLocation: "", description: "", included: "", excluded: "", amenities: "", tourPlan: "" },
    );
  }, [open, tour, form]);

  const keptImages = (tour?.images ?? []).filter((u) => !removed.includes(u));

  const submit = form.handleSubmit(async (v) => {
    if (keptImages.length + files.length === 0) {
      setImageError("Add at least one image");
      return;
    }
    const data: TourInput = {
      title: v.title,
      division: v.division,
      tourType: v.tourType,
      costFrom: v.costFrom,
      maxGuest: v.maxGuest,
      minAge: v.minAge,
      startDate: isoDay(v.startDate),
      endDate: isoDay(v.endDate),
      location: v.location || undefined,
      departureLocation: v.departureLocation || undefined,
      arrivalLocation: v.arrivalLocation || undefined,
      description: v.description || undefined,
      included: toList(v.included),
      excluded: toList(v.excluded),
      amenities: toList(v.amenities),
      tourPlan: toLines(v.tourPlan),
    };
    try {
      if (tour) {
        await update.mutateAsync({ id: tour._id, data: { ...data, deleteImages: removed }, files });
        toast.success("Tour updated", { description: v.title });
      } else {
        await create.mutateAsync({ data, files });
        toast.success("Tour created", { description: v.title });
      }
      onOpenChange(false);
    } catch (e) {
      toast.error(tour ? "Couldn't update the tour" : "Couldn't create the tour", { description: errorMessage(e) });
    }
  });

  const saving = create.isPending || update.isPending;
  const numberField = (onChange: (v: number | undefined) => void) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange(e.target.value === "" ? undefined : e.target.valueAsNumber);

  const text = (name: "location" | "departureLocation" | "arrivalLocation", label: string, placeholder: string) => (
    <FormField control={form.control} name={name} render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl><Input placeholder={placeholder} {...field} /></FormControl>
        <FormMessage />
      </FormItem>
    )} />
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-xl sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{tour ? "Edit tour" : "Create a new tour"}</DialogTitle>
          <DialogDescription>Images upload to Cloudinary. Lists accept one item per line or comma-separated.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form id="tour-form" onSubmit={submit} className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2" noValidate>
            <FormField control={form.control} name="title" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Title</FormLabel>
                <FormControl><Input placeholder="e.g. Sajek Valley Cloud Retreat" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="division" render={({ field }) => (
              <FormItem>
                <FormLabel>Division</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger className="w-full"><SelectValue placeholder="Select division" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {divisions?.data.map((d) => <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="tourType" render={({ field }) => (
              <FormItem>
                <FormLabel>Tour type</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger className="w-full"><SelectValue placeholder="Select type" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {tourTypes?.map((t) => <SelectItem key={t._id} value={t._id}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-4 sm:col-span-2 sm:grid-cols-3">
              <FormField control={form.control} name="costFrom" render={({ field }) => (
                <FormItem>
                  <FormLabel>Price / person (৳)</FormLabel>
                  <FormControl><Input type="number" min={0} placeholder="9800" value={field.value ?? ""} onChange={numberField(field.onChange)} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="maxGuest" render={({ field }) => (
                <FormItem>
                  <FormLabel>Max guests</FormLabel>
                  <FormControl><Input type="number" min={1} placeholder="20" value={field.value ?? ""} onChange={numberField(field.onChange)} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="minAge" render={({ field }) => (
                <FormItem>
                  <FormLabel>Min age</FormLabel>
                  <FormControl><Input type="number" min={0} placeholder="0" value={field.value ?? ""} onChange={numberField(field.onChange)} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="startDate" render={({ field }) => (
              <FormItem>
                <FormLabel>Start date</FormLabel>
                <FormControl><DatePicker value={field.value} onChange={field.onChange} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="endDate" render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>End date</FormLabel>
                <FormControl><DatePicker value={field.value} onChange={field.onChange} invalid={!!fieldState.error} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {text("location", "Location", "Sajek Valley, Rangamati")}
            {text("departureLocation", "Departure point", "Dhaka (Kalabagan)")}
            {text("arrivalLocation", "Destination", "Sajek Valley")}

            <FormField control={form.control} name="amenities" render={({ field }) => (
              <FormItem>
                <FormLabel>Amenities</FormLabel>
                <FormControl><Input placeholder="Wi-Fi, Bonfire, Hill cottage" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Description</FormLabel>
                <FormControl><Textarea rows={3} className="resize-none" placeholder="What makes this tour special?" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="included" render={({ field }) => (
              <FormItem>
                <FormLabel>Included</FormLabel>
                <FormControl><Textarea rows={4} className="resize-none" placeholder={"AC transport\nHotel stay\nBreakfast"} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="excluded" render={({ field }) => (
              <FormItem>
                <FormLabel>Not included</FormLabel>
                <FormControl><Textarea rows={4} className="resize-none" placeholder={"Personal expenses\nTips"} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="tourPlan" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Itinerary</FormLabel>
                <FormControl><Textarea rows={4} className="resize-none" placeholder={"Day 1: Night bus to Khagrachari…\nDay 2: Sunrise at Helipad…"} {...field} /></FormControl>
                <FormDescription>One day per line. Start with “Day 1:” to set the heading.</FormDescription>
                <FormMessage />
              </FormItem>
            )} />

            <div className="space-y-2 sm:col-span-2">
              <span className="text-sm font-medium">Images</span>
              <ImagePicker
                existing={tour?.images}
                removed={removed}
                onToggleRemove={(url) => setRemoved((r) => (r.includes(url) ? r.filter((x) => x !== url) : [...r, url]))}
                files={files}
                onFilesChange={(f) => (setFiles(f), setImageError(""))}
                invalid={!!imageError}
              />
              {imageError ? (
                <p className="text-sm text-destructive">{imageError}</p>
              ) : (
                <p className="text-xs text-muted-foreground">The first image is used as the card thumbnail. Up to 5 MB each.</p>
              )}
            </div>
          </form>
        </Form>

        <DialogFooter>
          <Button variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" form="tour-form" disabled={saving}>
            {saving && <Loader2 className="animate-spin" />}
            {saving ? (files.length ? "Uploading…" : "Saving…") : tour ? "Save changes" : "Create tour"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
