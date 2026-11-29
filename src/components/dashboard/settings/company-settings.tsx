import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAdminSettings, useSaveCompany } from "@/api/settings";
import { errorMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2, "Enter the company name").max(80),
  legalName: z.string().trim().max(120),
  tagline: z.string().trim().max(120),
  email: z.email("Enter a valid email"),
  phone: z.string().trim().min(5, "Enter a phone number").max(30),
  address: z.string().trim().min(5, "Enter the office address").max(200),
  website: z.url("Enter a full URL, e.g. https://tourpro.app").or(z.literal("")),
  supportHours: z.string().trim().max(80),
});
type Values = z.infer<typeof schema>;

/** Company details: shown on the website footer and contact page, and printed on invoices. */
export function CompanySettings() {
  const { data, isLoading } = useAdminSettings();
  const save = useSaveCompany();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", legalName: "", tagline: "", email: "", phone: "", address: "", website: "", supportHours: "" },
  });

  useEffect(() => {
    if (data) {
      const c = data.company;
      form.reset({ name: c.name, legalName: c.legalName ?? "", tagline: c.tagline ?? "", email: c.email, phone: c.phone, address: c.address, website: c.website ?? "", supportHours: c.supportHours ?? "" });
    }
  }, [data, form]);

  const submit = form.handleSubmit(async (v) => {
    try {
      await save.mutateAsync(v);
      toast.success("Company details saved", { description: "The website and new invoices use them right away." });
      form.reset(v);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  });

  const field = (name: keyof Values, label: string, opts: { type?: string; description?: string; area?: boolean; span?: boolean } = {}) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field: f }) => (
        <FormItem className={opts.span ? "sm:col-span-2" : undefined}>
          <FormLabel>{label}</FormLabel>
          <FormControl>{opts.area ? <Textarea rows={2} className="resize-none" {...f} /> : <Input type={opts.type ?? "text"} {...f} />}</FormControl>
          {opts.description && <FormDescription>{opts.description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Card className="rounded-xl shadow-none">
      <CardHeader>
        <CardTitle>Company details</CardTitle>
        <CardDescription>Shown in the website footer and on the contact page, and printed on every invoice.</CardDescription>
      </CardHeader>
      {isLoading ? (
        <CardContent><Skeleton className="h-64 rounded-lg" /></CardContent>
      ) : (
        <Form {...form}>
          <form onSubmit={submit}>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {field("name", "Brand name", { description: "Appears in the invoice header." })}
              {field("legalName", "Registered company name", { description: "Optional, printed on invoices." })}
              {field("tagline", "Tagline", { span: true })}
              {field("email", "Support email", { type: "email" })}
              {field("phone", "Support phone")}
              {field("address", "Office address", { area: true, span: true })}
              {field("website", "Website", { type: "url" })}
              {field("supportHours", "Support hours", { description: "e.g. Sat–Thu, 9am–8pm" })}
            </CardContent>
            <CardFooter className="mt-6 justify-end border-t pt-6">
              <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
                {save.isPending && <Loader2 className="animate-spin" />} Save changes
              </Button>
            </CardFooter>
          </form>
        </Form>
      )}
    </Card>
  );
}
