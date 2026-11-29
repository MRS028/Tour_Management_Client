import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useNotificationPrefs, useSaveNotificationPrefs } from "@/api/settings";
import { errorMessage } from "@/lib/api";
import type { NotificationType } from "@/types/api";

/** What each notification type means, grouped the way an operator thinks about them. */
const GROUPS: { title: string; items: { type: NotificationType; label: string; hint: string }[] }[] = [
  {
    title: "Bookings & payments",
    items: [
      { type: "booking_created", label: "New bookings", hint: "A traveler books a tour (before paying)." },
      { type: "booking_paid", label: "Payments received", hint: "A booking is paid through SSLCommerz." },
      { type: "booking_cancelled", label: "Cancellations", hint: "A booking is cancelled by a traveler or the team." },
      { type: "booking_payment_failed", label: "Failed payments", hint: "A payment attempt fails or is cancelled." },
      { type: "booking_refunded", label: "Refunds", hint: "A refund is started." },
    ],
  },
  {
    title: "Customers",
    items: [
      { type: "user_registered", label: "New accounts", hint: "Someone signs up." },
      { type: "review_created", label: "Reviews", hint: "A traveler leaves a review." },
      { type: "inquiry_created", label: "Contact messages", hint: "A message arrives from the contact form or the AI assistant." },
      { type: "identity_submitted", label: "ID verifications", hint: "A traveler sends their NID and selfie for review." },
    ],
  },
  {
    title: "About your own trips",
    items: [
      { type: "booking_confirmed", label: "Booking confirmed", hint: "When the team confirms one of your bookings." },
      { type: "booking_completed", label: "Trip completed", hint: "The reminder to review a trip you took." },
      { type: "guide_assigned", label: "Guide assignments", hint: "For guides: a tour is assigned to you." },
      { type: "identity_reviewed", label: "ID check result", hint: "Your own ID is approved or needs new photos." },
    ],
  },
];

/** In-app and live notifications for the signed-in user; saved on the server and enforced when sending. */
export function NotificationSettings() {
  const { data, isLoading } = useNotificationPrefs();
  const save = useSaveNotificationPrefs();
  const muted = new Set(data?.muted ?? []);

  const toggle = async (type: NotificationType, on: boolean) => {
    const next = new Set(muted);
    if (on) next.delete(type);
    else next.add(type);
    try {
      await save.mutateAsync([...next]);
      toast.success(on ? "Notifications on" : "Notifications off");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <Card className="rounded-xl shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">Notifications {save.isPending && <Loader2 className="size-4 animate-spin text-muted-foreground" />}</CardTitle>
        <CardDescription>Choose what appears in your notification bell. Emails to travelers about their own bookings are always sent.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <Skeleton className="h-64 rounded-lg" />
        ) : (
          GROUPS.map((g) => (
            <section key={g.title}>
              <h3 className="mb-2 text-sm font-semibold">{g.title}</h3>
              <ul className="divide-y rounded-lg border">
                {g.items
                  .filter((i) => !data || data.types.includes(i.type))
                  .map((i) => (
                    <li key={i.type}>
                      <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3">
                        <span>
                          <span className="block text-sm font-medium">{i.label}</span>
                          <span className="block text-xs text-muted-foreground">{i.hint}</span>
                        </span>
                        <Switch checked={!muted.has(i.type)} disabled={save.isPending} onCheckedChange={(on) => toggle(i.type, on)} aria-label={i.label} />
                      </label>
                    </li>
                  ))}
              </ul>
            </section>
          ))
        )}
      </CardContent>
    </Card>
  );
}
