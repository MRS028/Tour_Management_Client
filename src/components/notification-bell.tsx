import { useNavigate } from "react-router";
import { BadgeCheck, Bell, CalendarCheck, CheckCircle2, Compass, CreditCard, IdCard, Inbox, Star, Undo2, UserPlus, XCircle, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "@/api/notifications";
import type { AppNotification, NotificationType } from "@/types/api";
import { cn } from "@/lib/utils";

const ICON: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  booking_created: { icon: CalendarCheck, tone: "bg-primary/10 text-primary" },
  booking_paid: { icon: CreditCard, tone: "bg-success/10 text-success" },
  booking_payment_failed: { icon: XCircle, tone: "bg-destructive/10 text-destructive" },
  booking_cancelled: { icon: XCircle, tone: "bg-muted text-muted-foreground" },
  booking_confirmed: { icon: CheckCircle2, tone: "bg-success/10 text-success" },
  booking_completed: { icon: Star, tone: "bg-warning/10 text-warning" },
  user_registered: { icon: UserPlus, tone: "bg-info/10 text-info" },
  review_created: { icon: Star, tone: "bg-warning/10 text-warning" },
  inquiry_created: { icon: Inbox, tone: "bg-primary/10 text-primary" },
  guide_assigned: { icon: Compass, tone: "bg-info/10 text-info" },
  booking_refunded: { icon: Undo2, tone: "bg-info/10 text-info" },
  identity_submitted: { icon: IdCard, tone: "bg-primary/10 text-primary" },
  identity_reviewed: { icon: BadgeCheck, tone: "bg-success/10 text-success" },
};

/** "2m ago", "3h ago", "5d ago" */
const timeAgo = (iso: string) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
};

/** Bell with unread badge; list comes from GET /notification and updates live via the socket. */
export function NotificationBell({ className }: { className?: string }) {
  const navigate = useNavigate();
  const { data, isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const unread = data?.unread ?? 0;

  const open = (n: AppNotification) => {
    if (!n.read) markRead.mutate(n._id);
    if (n.link) navigate(n.link);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={cn("relative", className)} aria-label={unread ? `Notifications (${unread} unread)` : "Notifications"}>
          <Bell />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4.5 font-semibold text-primary-foreground">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 rounded-xl p-0 text-foreground">
        <div className="flex items-center justify-between px-4 py-3">
          <DropdownMenuLabel className="p-0 text-sm font-semibold">
            Notifications
            {unread > 0 && <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{unread} new</span>}
          </DropdownMenuLabel>
          <button
            type="button"
            className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
            disabled={unread === 0 || markAll.isPending}
            onClick={() => markAll.mutate()}
          >
            Mark all read
          </button>
        </div>
        <DropdownMenuSeparator className="m-0" />
        <ScrollArea className="max-h-96">
          {isLoading ? (
            <div className="space-y-3 p-4">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : !data?.items.length ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              <Bell className="mx-auto mb-2 size-5 opacity-50" />
              You're all caught up.
            </div>
          ) : (
            data.items.map((n) => {
              const { icon: Icon, tone } = ICON[n.type] ?? ICON.booking_created;
              return (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => open(n)}
                  className={cn("flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60", !n.read && "bg-primary/[0.03]")}
                >
                  <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", tone)}>
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn("text-sm", !n.read && "font-semibold")}>{n.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(n.createdAt)}</span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.message}</span>
                  </span>
                  {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
                </button>
              );
            })
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
