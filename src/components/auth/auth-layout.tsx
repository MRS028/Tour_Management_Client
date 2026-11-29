import type { ReactNode } from "react";
import { Link } from "react-router";
import { BellRing, FileText, MessageCircle } from "lucide-react";
import { BrandMark } from "@/components/dashboard/brand";
import { ModeToggle } from "@/components/layout/ModeToggler";
import { photo, PHOTOS } from "@/data/images";

interface AuthLayoutProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

const perks = [
  { icon: FileText, text: "Bookings and invoices in one place" },
  { icon: BellRing, text: "Live updates when a trip is confirmed or changes" },
  { icon: MessageCircle, text: "Reviews and messages to our planners" },
];

/** Split-screen layout for sign in, register, verification and password reset. */
export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh grid-cols-1 lg:grid-cols-[1fr_1.05fr]">
      <div className="flex min-w-0 flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark />
            <span className="font-display text-[1.35rem] leading-none">TourPro</span>
          </Link>
          <ModeToggle variant="ghost" />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-[2.3rem] leading-[1.1] text-balance">{title}</h1>
          <div className="mt-3 text-muted-foreground [overflow-wrap:anywhere]">{description}</div>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>

        <p className="text-center text-xs text-muted-foreground">© {new Date().getFullYear()} TourPro, Dhaka</p>
      </div>

      <div className="relative hidden overflow-hidden bg-primary lg:block dark:bg-[#0d3a2c]">
        <img src={photo(PHOTOS.cloudHills, 1600)} alt="" className="absolute inset-0 size-full object-cover opacity-45 mix-blend-luminosity" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="max-w-md font-display text-[2.4rem] leading-[1.1] text-balance">One account for every trip you take with us.</p>
          <ul className="mt-8 space-y-3 text-white/85">
            {perks.map((p) => (
              <li key={p.text} className="flex items-center gap-3">
                <p.icon className="size-4.5 shrink-0 text-leaf" /> {p.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
