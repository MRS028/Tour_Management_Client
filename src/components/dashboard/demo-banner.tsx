import { FlaskConical } from "lucide-react";

/** Shown on dashboard pages that have no backend API yet (sample data only). */
export function DemoBanner({ feature }: { feature: string }) {
  return (
    <div className="mb-6 flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-warning" />
      <p>
        <span className="font-medium">Preview with sample data.</span>{" "}
        <span className="text-muted-foreground">
          {feature} isn't connected to the backend yet — changes here are not saved.
        </span>
      </p>
    </div>
  );
}
