import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Clock, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Container, SectionHeading } from "@/components/public/section-heading";
import { PageHero } from "@/components/public/page-hero";
import { photo, PHOTOS } from "@/data/images";
import { useAuth } from "@/hooks/useAuth";
import { usePublicCompany } from "@/api/settings";
import { api, errorMessage } from "@/lib/api";
import { INQUIRY_TOPICS } from "@/types/api";
import { usePageMeta } from "@/hooks/usePageMeta";

const TOPICS = INQUIRY_TOPICS;

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.email("Enter a valid email address"),
  topic: z.enum(TOPICS, { message: "Choose a topic" }),
  message: z.string().trim().min(20, "Tell us a bit more (at least 20 characters)").max(1000),
});

type ContactValues = z.infer<typeof contactSchema>;


const faqs = [
  { q: "How do I pay for a tour?", a: "After you book, we send a secure SSLCommerz payment link. You can pay with bKash, Nagad, Rocket, or any Visa/Mastercard. Your booking is confirmed instantly after payment." },
  { q: "Can I cancel or change my booking?", a: "Yes. Cancellations up to 7 days before departure are fully refunded. Inside 7 days we refund 50%, or you can move to another departure date free of charge." },
  { q: "Do you run private or corporate tours?", a: "Absolutely. Any of our tours can be run privately for families, friends or office teams, and we can build custom itineraries for groups of 10 or more." },
  { q: "Is it safe for solo female travelers?", a: "Many of our travelers are solo women. Rooms can be shared with other female travelers, and every group has a guide plus our 24/7 support line." },
  { q: "What should I pack?", a: "We send a packing list for each tour a week before departure. Generally: comfortable shoes, light cotton clothes, a rain jacket in monsoon, sunscreen and a power bank." },
];

export default function Contact() {
  usePageMeta({ title: "Contact us", description: "Questions about a trip, a booking or a group tour? Message TourPro — we reply within one business day." });
  const { hash } = useLocation();
  // contact details come from Settings → Company
  const { data: company } = usePublicCompany();
  const channels = [
    { icon: Phone, title: "Call us", lines: [company?.phone ?? "…"] },
    { icon: Mail, title: "Email", lines: [company?.email ?? "…"] },
    { icon: MapPin, title: "Visit", lines: [company?.address ?? "…"] },
    { icon: Clock, title: "Office hours", lines: [company?.supportHours ?? "…", "On-trip support from your guide"] },
  ];
  const faqRef = useRef<HTMLElement>(null);
  const { user } = useAuth();
  const form = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: { name: "", email: "", message: "" } });

  // signed-in travelers don't need to type their details again
  useEffect(() => {
    if (user && !form.getValues("email")) form.reset({ ...form.getValues(), name: user.name, email: user.email });
  }, [user, form]);

  // support /contact#faq links from the footer
  useEffect(() => {
    if (hash !== "#faq") return;
    // wait a tick so layout (and the browser's own load scroll) has settled
    const id = window.setTimeout(() => faqRef.current?.scrollIntoView({ behavior: "smooth" }), 150);
    return () => window.clearTimeout(id);
  }, [hash]);

  return (
    <>
      <PageHero
        title="We'd love to help plan your trip"
        description="Questions about a tour, a booking or a custom group trip? Our team usually replies within a few hours."
        image={photo(PHOTOS.coconutBeach, 1800)}
      />

      <Container className="py-14 md:py-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((c) => (
            <div key={c.title} className="rounded-2xl border bg-card p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <c.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">{c.title}</h3>
              {c.lines.map((l) => (
                <p key={l} className="text-sm text-muted-foreground">{l}</p>
              ))}
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-xl border bg-card p-6 md:p-8">
            <h2 className="text-2xl font-semibold tracking-tight">Send us a message</h2>
            <p className="mt-1 text-sm text-muted-foreground">Fill in the form and we'll get back to you within one business day.</p>
            <Form {...form}>
              <form
                className="mt-6 grid items-start gap-4 sm:grid-cols-2"
                onSubmit={form.handleSubmit(async (v) => {
                  try {
                    await api("/inquiry", { method: "POST", body: v });
                    toast.success("Message sent!", { description: `Thanks ${v.name.split(" ")[0]}, we'll reply to ${v.email} within one business day.` });
                    form.reset({ name: user?.name ?? "", email: user?.email ?? "", message: "" });
                  } catch (e) {
                    toast.error("Couldn't send your message", { description: errorMessage(e) });
                  }
                })}
              >
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl><Input autoComplete="name" placeholder="Your name" {...field} /></FormControl>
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
                <FormField control={form.control} name="topic" render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Topic</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full"><SelectValue placeholder="What is this about?" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TOPICS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="message" render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Message</FormLabel>
                    <FormControl><Textarea rows={5} className="resize-none" placeholder="Tell us your dates, group size and what you'd like to see…" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" size="lg" className="sm:col-span-2 sm:justify-self-start" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Send />} Send message
                </Button>
              </form>
            </Form>
          </div>

          <section ref={faqRef} id="faq" className="scroll-mt-24">
            <SectionHeading className="mb-4" title="Common questions" />
            <Accordion type="single" collapsible defaultValue="item-0" className="rounded-2xl border bg-card px-5">
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`item-${i}`}>
                  <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        </div>
      </Container>
    </>
  );
}
