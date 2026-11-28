import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { initials } from "@/lib/format";

interface ProfileHeroProps {
  backTo: string;
  backLabel: string;
  name: string;
  avatar: string;
  subtitle: ReactNode;
  badges?: ReactNode;
  actions?: ReactNode;
  stats: { label: string; value: ReactNode }[];
}

/** Header card for customer / guide detail pages. */
export function ProfileHero({ backTo, backLabel, name, avatar, subtitle, badges, actions, stats }: ProfileHeroProps) {
  return (
    <>
      <Button variant="ghost" size="sm" className="mb-4 -ml-2 text-muted-foreground" asChild>
        <Link to={backTo}>
          <ArrowLeft /> {backLabel}
        </Link>
      </Button>
      <Card className="mb-6 gap-0 overflow-hidden rounded-2xl py-0 shadow-none">
        <div className="h-24 bg-gradient-to-r from-primary/15 via-brand-accent/10 to-transparent" />
        <div className="flex flex-col gap-4 px-6 pb-6 md:flex-row md:items-end md:justify-between">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end">
            <Avatar className="size-20 border-4 border-card shadow-sm">
              <AvatarImage src={avatar} alt={name} />
              <AvatarFallback className="text-lg">{initials(name)}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight">{name}</h1>
                {badges}
              </div>
              <div className="text-sm text-muted-foreground">{subtitle}</div>
            </div>
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        <div className="grid grid-cols-2 border-t md:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} className={`px-6 py-4 ${i > 0 ? "md:border-l" : ""} ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t md:border-t-0" : ""}`}>
              <div className="text-xs text-muted-foreground">{s.label}</div>
              <div className="tabular mt-1 text-lg font-semibold">{s.value}</div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
