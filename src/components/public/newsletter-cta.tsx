import { useState } from "react";
import { z } from "zod";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { photo, PHOTOS } from "@/data/images";

const emailSchema = z.email();

/** Full-width call-to-action band with a validated newsletter signup. */
export function NewsletterCta() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSchema.safeParse(email.trim()).success) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setEmail("");
    toast.success("You're on the list!", { description: "Expect early-bird deals in your inbox." });
  };

  return (
    <section className="relative overflow-hidden rounded-3xl">
      <img src={photo(PHOTOS.mountainLake, 1800)} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-indigo-950/50" />
      <div className="relative grid gap-8 px-6 py-14 text-white md:grid-cols-2 md:items-center md:px-12 md:py-16">
        <div className="space-y-3">
          <p className="text-sm font-semibold tracking-wide text-indigo-300 uppercase">Early-bird deals</p>
          <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">Get up to 20% off your next adventure</h2>
          <p className="max-w-md text-white/75">Join 12,000+ travelers who get first access to new departures and seasonal offers.</p>
        </div>
        <form onSubmit={submit} noValidate className="space-y-2">
          <div className="flex flex-col gap-2 rounded-2xl bg-white/10 p-2 backdrop-blur sm:flex-row">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-label="Email address"
              aria-invalid={!!error}
              className="h-11 border-0 bg-white text-slate-900 placeholder:text-slate-500 dark:bg-white"
            />
            <Button type="submit" size="lg" className="h-11">
              <Send /> Subscribe
            </Button>
          </div>
          <p className="min-h-5 px-2 text-sm text-rose-300">{error}</p>
        </form>
      </div>
    </section>
  );
}
