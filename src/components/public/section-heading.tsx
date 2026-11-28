import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
}

/** Eyebrow + title + description used at the top of each public section. */
export function SectionHeading({ eyebrow, title, description, align = "left", action, className }: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl space-y-3", align === "center" && "mx-auto")}>
        {eyebrow && <p className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>}
        <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>
        {description && <p className="text-pretty text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** Centered page width wrapper for public pages. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 md:px-6", className)}>{children}</div>;
}
