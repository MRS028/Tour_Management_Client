import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const companySchema = z.object({
  agency: z.string().trim().min(2, "Enter your agency name"),
  website: z.url("Enter a full URL, e.g. https://tourpro.app").or(z.literal("")),
  supportEmail: z.email("Enter a valid email"),
  currency: z.enum(["USD", "EUR", "GBP", "BDT"]),
  timezone: z.string().min(1, "Choose a time zone"),
  address: z.string().trim().max(200).optional(),
});

type CompanyValues = z.infer<typeof companySchema>;

const TIMEZONES = ["UTC", "Europe/London", "Europe/Athens", "Asia/Dhaka", "Asia/Tokyo", "America/New_York"];

export function CompanySettings() {
  const form = useForm<CompanyValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      agency: "TourPro Travel Ltd.",
      website: "https://tourpro.app",
      supportEmail: "support@tourpro.app",
      currency: "USD",
      timezone: "UTC",
      address: "221B Market Street, London",
    },
  });

  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Company</CardTitle>
        <CardDescription>Details used on invoices, vouchers and emails.</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((v) => {
            toast.success("Company settings saved");
            form.reset(v);
          })}
        >
          <CardContent className="grid items-start gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="agency" render={({ field }) => (
              <FormItem>
                <FormLabel>Agency name</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="website" render={({ field }) => (
              <FormItem>
                <FormLabel>Website</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="supportEmail" render={({ field }) => (
              <FormItem>
                <FormLabel>Support email</FormLabel>
                <FormControl><Input type="email" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="currency" render={({ field }) => (
              <FormItem>
                <FormLabel>Default currency</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="USD">USD — US Dollar</SelectItem>
                    <SelectItem value="EUR">EUR — Euro</SelectItem>
                    <SelectItem value="GBP">GBP — British Pound</SelectItem>
                    <SelectItem value="BDT">BDT — Bangladeshi Taka</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="timezone" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Time zone</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Business address</FormLabel>
                <FormControl><Textarea rows={2} className="resize-none" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
          <CardFooter className="mt-6 justify-end gap-2 border-t">
            <Button type="button" variant="outline" disabled={!form.formState.isDirty} onClick={() => form.reset()}>
              Discard
            </Button>
            <Button type="submit" disabled={!form.formState.isDirty}>
              Save changes
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
