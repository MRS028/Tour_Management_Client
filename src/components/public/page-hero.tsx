import type { ReactNode } from "react";
import { Container } from "./section-heading";

/**
 * Top banner of inner public pages: a bottle-green panel with the title, and the photo beside it
 * (the same split as the home hero, without the sun — that stays unique to the home page).
 */
export function PageHero({ title, description, image, children }: { title: string; description?: string; image: string; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-primary text-primary-foreground dark:bg-[#0d3a2c] dark:text-white">
      <img src={image} alt="" className="absolute inset-y-0 right-0 -z-10 hidden h-full w-[42%] object-cover lg:block" />
      <Container className="py-14 md:py-20">
        <div className="max-w-xl lg:max-w-[52%]">
          <h1 className="font-display text-[2.6rem] leading-[1.05] text-balance md:text-[3.4rem]">{title}</h1>
          {description && <p className="mt-4 max-w-lg text-lg leading-relaxed text-pretty text-white/80">{description}</p>}
          {children}
        </div>
      </Container>
    </section>
  );
}
