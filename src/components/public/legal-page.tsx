import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Container } from "@/components/public/section-heading";
import { cn } from "@/lib/utils";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/**
 * Reading layout for the Terms and Privacy pages: a plain header, a "contents" rail that follows
 * the section you are reading, and numbered sections with linkable anchors.
 */
export function LegalPage({
  title,
  intro,
  updated,
  sections,
  sibling,
}: {
  title: string;
  intro: ReactNode;
  updated: string;
  sections: LegalSection[];
  sibling: { to: string; label: string };
}) {
  const [active, setActive] = useState(sections[0]?.id);

  // highlight the section currently in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      // a section counts as "current" once its heading is just below the sticky header
      { rootMargin: "-80px 0px -60% 0px" },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    // the last section is too short to reach the top, so pick it once the article has been read to the end
    const last = sections[sections.length - 1];
    const onScroll = () => {
      const end = document.getElementById(last.id)?.getBoundingClientRect().bottom ?? Infinity;
      if (end <= window.innerHeight) setActive(last.id);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [sections]);

  // opening /privacy#cookies scrolls to that section once the page has rendered
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id && document.getElementById(id)) {
      document.getElementById(id)?.scrollIntoView();
      setActive(id);
    }
  }, []);

  return (
    <Container className="py-12 md:py-20">
      <header className="max-w-3xl border-b pb-10">
        <p className="text-sm font-medium text-primary">Legal</p>
        <h1 className="mt-2 font-display text-[2.6rem] leading-[1.05] text-balance md:text-[3.4rem]">{title}</h1>
        <div className="mt-5 max-w-2xl space-y-3 text-lg leading-relaxed text-pretty text-muted-foreground">{intro}</div>
        <p className="mt-6 text-sm text-muted-foreground">
          Last updated <time>{updated}</time> ·{" "}
          <Link to={sibling.to} className="font-medium text-primary hover:underline">
            {sibling.label}
          </Link>
        </p>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Contents" className="hidden lg:block">
          <div className="sticky top-24">
            <p className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Contents</p>
            <ol className="space-y-1 border-l text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={() => setActive(s.id)}
                    aria-current={active === s.id ? "location" : undefined}
                    className={cn(
                      "-ml-px block border-l-2 py-1 pl-3 transition-colors",
                      active === s.id ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span className="tabular mr-1.5 text-muted-foreground">{i + 1}.</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="max-w-3xl space-y-12">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-display text-[1.65rem] leading-tight">
                <a href={`#${s.id}`} className="hover:text-primary">
                  <span className="tabular mr-2 text-muted-foreground">{i + 1}.</span>
                  {s.title}
                </a>
              </h2>
              <div className="legal-prose mt-4">{s.body}</div>
            </section>
          ))}
        </article>
      </div>
    </Container>
  );
}
