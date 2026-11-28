import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const guideSchema = z.object({
  name: z.string().trim().min(3, "Enter the guide's full name"),
  email: z.email("Enter a valid email"),
  phone: z.string().trim().min(7, "Enter a phone number"),
  specialty: z.string().trim().min(3, "What do they specialise in?"),
  region: z.string().trim().min(2, "Enter a region"),
  languages: z.string().trim().min(2, "Add at least one language"),
  experienceYears: z.number({ message: "Enter years of experience" }).int().min(0).max(50),
});

export type GuideFormValues = z.infer<typeof guideSchema>;

const blank: Partial<GuideFormValues> = { name: "", email: "", phone: "", specialty: "", region: "", languages: "" };

export function GuideFormDialog({ open, onOpenChange, onSubmit }: { open: boolean; onOpenChange: (o: boolean) => void; onSubmit: (v: GuideFormValues) => void }) {
  const form = useForm<GuideFormValues>({ resolver: zodResolver(guideSchema), defaultValues: blank });

  useEffect(() => {
    if (open) form.reset(blank);
  }, [open, form]);

  const text = (name: Exclude<keyof GuideFormValues, "experienceYears">, label: string, placeholder: string, description?: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input placeholder={placeholder} {...field} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add tour guide</DialogTitle>
          <DialogDescription>They will get an invite to set up their guide profile.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form id="guide-form" onSubmit={form.handleSubmit(onSubmit)} className="grid items-start gap-4 sm:grid-cols-2">
            {text("name", "Full name", "Jane Doe")}
            {text("email", "Email", "jane@tourpro.app")}
            {text("phone", "Phone", "+44 20 7946 0000")}
            {text("region", "Region", "Greece")}
            {text("specialty", "Specialty", "Island & Sailing")}
            <FormField
              control={form.control}
              name="experienceYears"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Experience (years)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      placeholder="5"
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="sm:col-span-2">{text("languages", "Languages", "English, Greek", "Separate languages with commas.")}</div>
          </form>
        </Form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="guide-form">
            Add guide
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
