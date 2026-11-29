import { Link } from "react-router";
import { ArrowRight, Compass, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/public/section-heading";
import { PageHero } from "@/components/public/page-hero";
import { photo, PHOTOS } from "@/data/images";
import { initials } from "@/lib/format";
import { usePageMeta } from "@/hooks/usePageMeta";

const stats = [
  { value: "2016", label: "Founded in Dhaka" },
  { value: "25,000+", label: "Travelers hosted" },
  { value: "40+", label: "Local guides" },
  { value: "4.8★", label: "Average rating" },
];

const values = [
  { icon: Compass, title: "Local first", text: "Our guides grew up where you travel. They know the shortcuts, the stories and the best tea stall in town." },
  { icon: ShieldCheck, title: "Safety, always", text: "Licensed transport, verified stays, life jackets on every boat and a 24/7 support line on every trip." },
  { icon: Leaf, title: "Leave it better", text: "Small groups, no single-use plastic on our launches and fair pay for host communities." },
  { icon: HeartHandshake, title: "Honest pricing", text: "One clear price with transport, stays and guides included — no surprise add-ons on arrival." },
];

const team = [
  { name: "Ayesha Siddiqua", role: "Founder & CEO", avatar: "https://randomuser.me/api/portraits/women/68.jpg" },
  { name: "Rakib Hasan", role: "Head of Operations", avatar: "https://randomuser.me/api/portraits/men/52.jpg" },
  { name: "Mithila Chakma", role: "Lead Guide, Hill Tracts", avatar: "https://randomuser.me/api/portraits/women/26.jpg" },
  { name: "Sabbir Rahman", role: "Lead Guide, Sundarbans", avatar: "https://randomuser.me/api/portraits/men/36.jpg" },
];

const About = () => {
  usePageMeta({ title: "About us", description: "Meet TourPro — a Bangladeshi team of local guides and travel planners running small-group tours across the country." });
  return (
    <>
      <PageHero
        eyebrow="About TourPro"
        title="We help people fall in love with Bangladesh"
        description="A Dhaka-based team of travelers, guides and planners building the trips we always wanted to take."
        image={photo(PHOTOS.lakeBoat, 1800)}
      />

      <Container className="grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-4">
          <img src={photo(PHOTOS.forestBridge, 700)} alt="Forest walkway" loading="lazy" className="aspect-[3/4] w-full rounded-3xl object-cover" />
          <img src={photo(PHOTOS.coconutBeach, 700)} alt="Island beach" loading="lazy" className="mt-10 aspect-[3/4] w-full rounded-3xl object-cover" />
        </div>
        <div>
          <SectionHeading
            className="mb-6"
            eyebrow="Our story"
            title="From weekend trips with friends to a team of forty"
          />
          <div className="space-y-4 text-pretty text-muted-foreground">
            <p>
              TourPro started in 2016 when a few friends kept organising weekend trips to Sajek and Srimangal for everyone they knew. Planning was always the hard part —
              bus tickets, jeep bookings, a decent place to stay — so we started doing it properly.
            </p>
            <p>
              Today we run small-group tours across six divisions with our own guides and trusted partners, from the coral island of Saint Martin to the mangroves of the
              Sundarbans. The goal hasn't changed: make it effortless to see how beautiful this country is.
            </p>
          </div>
          <Button asChild className="mt-6">
            <Link to="/tours">
              Find a tour <ArrowRight />
            </Link>
          </Button>
        </div>
      </Container>

      <section className="border-y bg-card">
        <Container className="grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="tabular text-3xl font-semibold tracking-tight text-primary md:text-4xl">{s.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </Container>
      </section>

      <Container className="py-16 md:py-24">
        <SectionHeading align="center" eyebrow="What we believe" title="The way we travel" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl border bg-card p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <v.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">{v.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{v.text}</p>
            </div>
          ))}
        </div>
      </Container>

      <section className="bg-muted/40 py-16 md:py-24">
        <Container>
          <SectionHeading align="center" eyebrow="The team" title="The people behind your trip" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((m) => (
              <div key={m.name} className="rounded-2xl border bg-card p-6 text-center">
                <Avatar className="mx-auto size-24">
                  <AvatarImage src={m.avatar} alt={m.name} />
                  <AvatarFallback className="text-lg">{initials(m.name)}</AvatarFallback>
                </Avatar>
                <h3 className="mt-4 font-semibold">{m.name}</h3>
                <p className="text-sm text-muted-foreground">{m.role}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
};

export default About;
