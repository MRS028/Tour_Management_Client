import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/format";

const BAR_HEIGHT = 72;

/**
 * Phones and tablets: the booking panel sits below the whole tour description, so this bar keeps
 * the price and a "Book now" button on screen until the panel itself comes into view.
 * While it shows, it sets --mobile-bar so the chat button moves up out of its way.
 */
export function MobileBookBar({ targetId, price }: { targetId: string; price: number }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    const small = window.matchMedia("(max-width: 1023px)");
    if (!target) return;
    let below = true;
    const update = () => setShow(small.matches && below);
    // visible only while the booking panel is still further down the page
    const observer = new IntersectionObserver(([entry]) => {
      below = !entry.isIntersecting && entry.boundingClientRect.top > 0;
      update();
    });
    observer.observe(target);
    small.addEventListener("change", update);
    return () => {
      observer.disconnect();
      small.removeEventListener("change", update);
    };
  }, [targetId]);

  useEffect(() => {
    document.documentElement.style.setProperty("--mobile-bar", show ? `${BAR_HEIGHT}px` : "0px");
    return () => {
      document.documentElement.style.removeProperty("--mobile-bar");
    };
  }, [show]);

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur-md transition-transform duration-200 lg:hidden ${show ? "translate-y-0" : "pointer-events-none translate-y-full"}`}
      style={{ height: BAR_HEIGHT, paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        <div className="min-w-0">
          <div className="text-xs text-muted-foreground">From</div>
          <div className="tabular truncate text-lg font-semibold leading-tight">
            {formatBDT(price)} <span className="text-xs font-normal text-muted-foreground">/person</span>
          </div>
        </div>
        <Button
          size="lg"
          tabIndex={show ? 0 : -1}
          onClick={() => document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" })}
        >
          Book now
        </Button>
      </div>
    </div>
  );
}
