import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

const GROUPS = [
  {
    title: "Bookings",
    items: [
      { id: "new-booking", label: "New booking", description: "When a customer books any tour.", on: true },
      { id: "cancellation", label: "Cancellations", description: "When a booking is cancelled or refunded.", on: true },
      { id: "low-seats", label: "Low availability", description: "When a departure has fewer than 3 seats left.", on: false },
    ],
  },
  {
    title: "Payments",
    items: [
      { id: "payment", label: "Payment received", description: "Every successful payment.", on: false },
      { id: "failed", label: "Failed payments", description: "When a payment attempt fails.", on: true },
    ],
  },
  {
    title: "Reviews",
    items: [
      { id: "review", label: "New review", description: "When a guest leaves a review.", on: true },
      { id: "low-rating", label: "Low ratings only", description: "Only reviews of 3 stars or less.", on: false },
    ],
  },
];

export function NotificationSettings() {
  const [state, setState] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(GROUPS.flatMap((g) => g.items.map((i) => [i.id, i.on]))),
  );

  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what you hear about. Changes save automatically.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {GROUPS.map((group, gi) => (
          <div key={group.title} className="space-y-4">
            {gi > 0 && <Separator />}
            <h4 className="text-sm font-medium">{group.title}</h4>
            {group.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label htmlFor={item.id}>{item.label}</Label>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
                <Switch
                  id={item.id}
                  checked={state[item.id]}
                  onCheckedChange={(on) => {
                    setState((s) => ({ ...s, [item.id]: on }));
                    toast.success(`${item.label} ${on ? "enabled" : "disabled"}`);
                  }}
                />
              </div>
            ))}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
