import type { ReactNode } from "react";
import { Container } from "./section-heading";

/** Compact banner at the top of inner public pages. */
export function PageHero({ eyebrow, title, description, image, children }: { eyebrow?: string; title: string; description?: string; image: string; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden">
      <img src={image} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/85 via-slate-950/65 to-slate-950/30" />
      <Container className="py-16 text-white md:py-20">
        {eyebrow && <p className="text-sm font-semibold tracking-wide text-indigo-300 uppercase">{eyebrow}</p>}
        <h1 className="mt-2 max-w-2xl text-4xl font-semibold tracking-tight text-balance md:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-xl text-lg text-pretty text-white/80">{description}</p>}
        {children}
      </Container>
    </section>
  );
}
