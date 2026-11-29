import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { useTours } from "@/api/tours";
import { formatShortDate } from "@/lib/format";

/** Checklist of tours (used to link vehicles and hotels to the trips they serve). */
export function TourPicker({ value, onChange }: { value: string[]; onChange: (ids: string[]) => void }) {
  const { data, isLoading } = useTours({ limit: 100, sort: "startDate" });
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);

  if (isLoading) return <Skeleton className="h-32 rounded-lg" />;
  return (
    <ul className="max-h-44 space-y-0.5 overflow-y-auto rounded-lg border p-1.5">
      {data?.data.map((t) => (
        <li key={t._id}>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
            <Checkbox checked={value.includes(t._id)} onCheckedChange={() => toggle(t._id)} />
            <span className="min-w-0 flex-1 truncate">{t.title}</span>
            {t.startDate && <span className="shrink-0 text-xs text-muted-foreground">{formatShortDate(t.startDate)}</span>}
          </label>
        </li>
      ))}
    </ul>
  );
}
