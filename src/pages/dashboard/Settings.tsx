import { useSearchParams } from "react-router";
import { Bell, Building2, CreditCard, IdCard, Palette, ShieldCheck, UserRound } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import ProfileSettings from "@/pages/account/Profile";
import { CompanySettings } from "@/components/dashboard/settings/company-settings";
import { NotificationSettings } from "@/components/dashboard/settings/notification-settings";
import { BillingSettings } from "@/components/dashboard/settings/billing-settings";
import { VerificationSettings } from "@/components/dashboard/settings/verification-settings";
import SecuritySettings from "@/pages/account/Security";
import { useTheme } from "@/hooks/useTheme";
import type { Theme } from "@/providers/theme.provider";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "profile", label: "Profile", icon: UserRound },
  { value: "company", label: "Company", icon: Building2 },
  { value: "appearance", label: "Appearance", icon: Palette },
  { value: "notifications", label: "Notifications", icon: Bell },
  { value: "billing", label: "Payments & invoices", icon: CreditCard },
  { value: "verification", label: "ID verification", icon: IdCard },
  { value: "security", label: "Security", icon: ShieldCheck },
] as const;

function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const options: { value: Theme; label: string; preview: string }[] = [
    { value: "light", label: "Light", preview: "bg-slate-50" },
    { value: "dark", label: "Dark", preview: "bg-slate-900" },
    { value: "system", label: "System", preview: "bg-gradient-to-r from-slate-50 from-50% to-slate-900 to-50%" },
  ];
  return (
    <Card className="rounded-xl shadow-none">
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>Pick how TourPro looks on this device.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => setTheme(o.value)}
            className={cn(
              "rounded-xl border-2 p-2 text-left transition-colors hover:border-primary/40",
              theme === o.value ? "border-primary" : "border-transparent bg-muted/40",
            )}
          >
            <div className={cn("flex h-24 flex-col gap-2 rounded-lg border p-3", o.preview)}>
              <div className="h-2 w-1/2 rounded-full bg-indigo-500/70" />
              <div className="h-2 w-3/4 rounded-full bg-slate-400/40" />
              <div className="h-2 w-2/3 rounded-full bg-slate-400/40" />
            </div>
            <div className="mt-2 px-1 text-sm font-medium">{o.label}</div>
          </button>
        ))}
      </CardContent>
    </Card>
  );
}

export default function Settings() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.value === params.get("tab")) ? params.get("tab")! : "profile";

  return (
    <>
      <PageHeader title="Settings" description="Manage your account, company and workspace preferences." />
      <Tabs
        value={tab}
        onValueChange={(v) => setParams({ tab: v }, { replace: true })}
        orientation="vertical"
        className="flex flex-col gap-6 lg:flex-row lg:items-start"
      >
        <TabsList className="h-auto w-full shrink-0 flex-row justify-start overflow-x-auto bg-transparent p-0 lg:w-56 lg:overflow-visible lg:flex-col lg:items-stretch">
          {TABS.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="justify-start gap-2 rounded-lg px-3 py-2 data-[state=active]:bg-card data-[state=active]:shadow-xs lg:flex-none"
            >
              <t.icon /> {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="min-w-0 flex-1 lg:max-w-3xl">
          <TabsContent value="profile"><ProfileSettings /></TabsContent>
          <TabsContent value="company"><CompanySettings /></TabsContent>
          <TabsContent value="appearance"><AppearanceSettings /></TabsContent>
          <TabsContent value="notifications"><NotificationSettings /></TabsContent>
          <TabsContent value="billing"><BillingSettings /></TabsContent>
          <TabsContent value="verification"><VerificationSettings /></TabsContent>
          <TabsContent value="security"><SecuritySettings /></TabsContent>
        </div>
      </Tabs>
    </>
  );
}
