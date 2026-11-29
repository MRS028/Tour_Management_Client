import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatShortDate, MOCK_TODAY } from "@/lib/format";

interface DateRangePickerProps {
  value: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
}

const DAY = 864e5;

/** Two-month range calendar with quick presets. */
export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const presets = [
    { label: "Last 7 days", days: 7 },
    { label: "Last 30 days", days: 30 },
    { label: "Last 90 days", days: 90 },
  ];
  const today = new Date(MOCK_TODAY);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="justify-start bg-card font-normal">
          <CalendarIcon />
          {value?.from ? (
            value.to ? (
              <>
                {formatShortDate(value.from)} – {formatShortDate(value.to)}
              </>
            ) : (
              formatShortDate(value.from)
            )
          ) : (
            "Pick a date range"
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="flex w-auto flex-col p-0 sm:flex-row" align="end">
        <div className="flex gap-1 border-b p-2 sm:flex-col sm:border-r sm:border-b-0">
          {presets.map((p) => (
            <Button
              key={p.label}
              variant="ghost"
              size="sm"
              className="justify-start"
              onClick={() => {
                onChange({ from: new Date(today.getTime() - p.days * DAY), to: today });
                setOpen(false);
              }}
            >
              {p.label}
            </Button>
          ))}
        </div>
        <Calendar mode="range" numberOfMonths={2} defaultMonth={value?.from} selected={value} onSelect={onChange} />
      </PopoverContent>
    </Popover>
  );
}
