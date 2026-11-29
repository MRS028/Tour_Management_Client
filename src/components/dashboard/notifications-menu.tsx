import { useState } from "react";
import { Bell, CalendarCheck, CreditCard, Star, XCircle, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface Notification {
  id: number;
  title: string;
  body: string;
  time: string;
  icon: LucideIcon;
  tone: string;
  unread: boolean;
}

const initialNotifications: Notification[] = [
  { id: 1, title: "New booking", body: "Sophia Carter booked Santorini Sunset Escape for 2 travelers.", time: "2m ago", icon: CalendarCheck, tone: "bg-primary/10 text-primary", unread: true },
  { id: 2, title: "Payment received", body: "$4,280 received for booking BK-2041.", time: "18m ago", icon: CreditCard, tone: "bg-success/10 text-success", unread: true },
  { id: 3, title: "New 5-star review", body: "“Absolutely magical trip” on Bali Wellness Retreat.", time: "1h ago", icon: Star, tone: "bg-warning/10 text-warning", unread: true },
  { id: 4, title: "Booking cancelled", body: "BK-2033 to Kyoto was cancelled by the customer.", time: "3h ago", icon: XCircle, tone: "bg-destructive/10 text-destructive", unread: false },
];

export function NotificationsMenu() {
  const [items, setItems] = useState(initialNotifications);
  const unreadCount = items.filter((n) => n.unread).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 rounded-xl p-0">
        <div className="flex items-center justify-between px-4 py-3">
          <DropdownMenuLabel className="p-0 text-sm font-semibold">
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {unreadCount} new
              </span>
            )}
          </DropdownMenuLabel>
          <button
            type="button"
            className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
            disabled={unreadCount === 0}
            onClick={() => setItems((prev) => prev.map((n) => ({ ...n, unread: false })))}
          >
            Mark all read
          </button>
        </div>
        <DropdownMenuSeparator className="m-0" />
        <ScrollArea className="h-80">
          {items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))}
              className="flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60"
            >
              <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", n.tone)}>
                <n.icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{n.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{n.time}</span>
                </span>
                <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.body}</span>
              </span>
              {n.unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
            </button>
          ))}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
