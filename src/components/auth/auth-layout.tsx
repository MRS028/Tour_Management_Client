import type { ReactNode } from "react";
import { Link } from "react-router";
import { Star } from "lucide-react";
import { BrandMark } from "@/components/dashboard/brand";
import { ModeToggle } from "@/components/layout/ModeToggler";
import { photo, PHOTOS } from "@/data/images";

interface AuthLayoutProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

/** Split-screen layout for login, register and email verification. */
export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark />
            <span className="text-lg font-semibold tracking-tight">TourPro</span>
          </Link>
          <ModeToggle variant="ghost" />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          <div className="mt-2 text-sm text-muted-foreground">{description}</div>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>

        <p className="text-center text-xs text-muted-foreground">© {new Date().getFullYear()} TourPro · Dhaka, Bangladesh</p>
      </div>

      <div className="relative hidden overflow-hidden lg:block">
        <img src={photo(PHOTOS.cloudHills, 1600)} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
        <figure className="absolute inset-x-0 bottom-0 p-12 text-white">
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <blockquote className="mt-4 max-w-md text-xl leading-relaxed font-medium text-balance">
            “Waking up above the clouds in Sajek was unreal. TourPro handled everything — we just enjoyed it.”
          </blockquote>
          <figcaption className="mt-4 text-sm text-white/75">Nusrat Jahan · Sajek Valley Cloud Retreat</figcaption>
        </figure>
      </div>
    </div>
  );
}
