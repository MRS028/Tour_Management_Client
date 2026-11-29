import { useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAdminSettings, useSaveBilling, type BillingSettings as Billing } from "@/api/settings";
import { useAuth } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Payments & invoicing: gateway status (read-only, from server config) and invoice details. */
export function BillingSettings() {
  const { user } = useAuth();
  const { data, isLoading } = useAdminSettings();
  const save = useSaveBilling();
  const canEdit = user?.role === "SUPER_ADMIN";
  const [f, setF] = useState<Billing>({ invoicePrefix: "INV", vatRegistrationNo: "", tradeLicenseNo: "", invoiceNote: "" });

  useEffect(() => {
    if (data) setF({ invoicePrefix: data.billing.invoicePrefix, vatRegistrationNo: data.billing.vatRegistrationNo ?? "", tradeLicenseNo: data.billing.tradeLicenseNo ?? "", invoiceNote: data.billing.invoiceNote ?? "" });
  }, [data]);

  if (isLoading || !data) return <Skeleton className="h-96 rounded-xl" />;
  const g = data.gateway;
  const preview = `${(f.invoicePrefix || "INV").toUpperCase()}-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}-1A2B3C`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save.mutateAsync({ ...f, invoicePrefix: f.invoicePrefix.toUpperCase() });
      toast.success("Invoice settings saved", { description: "New invoice downloads use them." });
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const status = (ok: boolean, label: string) => (
    <span className={cn("flex items-center gap-1.5 text-sm", ok ? "text-success" : "text-warning")}>
      {ok ? <CheckCircle2 className="size-4" /> : <CircleAlert className="size-4" />} {label}
    </span>
  );

  return (
    <div className="space-y-6">
      <Card className="rounded-xl shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Payment gateway
            <Badge className={cn("rounded-full border-0", g.mode === "live" ? "bg-success/10 text-success" : "bg-warning/15 text-warning")}>{g.mode === "live" ? "Live" : "Sandbox (test)"}</Badge>
          </CardTitle>
          <CardDescription>{g.provider}: bKash, Nagad, Rocket and cards. These values come from the server configuration (.env) and are read-only here.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <div className="text-xs text-muted-foreground">Collected this month</div>
            <div className="tabular font-display text-[1.8rem] leading-tight">{formatBDT(g.thisMonth.collected)}</div>
            <div className="text-xs text-muted-foreground">{g.thisMonth.payments} payments{g.thisMonth.discounts ? `, ${formatBDT(g.thisMonth.discounts)} in promo discounts` : ""}</div>
          </div>
          <div className="space-y-1.5">
            <div className="text-xs text-muted-foreground">Store</div>
            <div className="font-mono text-sm">{g.storeId ?? "not set"}</div>
            {status(g.mode === "live", g.mode === "live" ? "Taking real payments" : "Test payments only")}
          </div>
          <div className="space-y-1.5">
            <div className="text-xs text-muted-foreground">Last payment</div>
            <div className="text-sm">{g.lastPaymentAt ? formatDate(g.lastPaymentAt) : "None yet"}</div>
            {status(g.ipnConfigured, g.ipnConfigured ? "IPN set up" : "IPN not set (SSL_COMMERZ_IPN_URL)")}
          </div>
        </CardContent>
        <CardFooter className="flex-wrap gap-x-6 gap-y-1 border-t pt-4 text-xs text-muted-foreground">
          <span>Email: {data.services.email}</span>
          <span>AI assistant: {data.services.aiAssistant}</span>
        </CardFooter>
      </Card>

      <Card className="rounded-xl shadow-none">
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
          <CardDescription>{canEdit ? "Printed on every invoice PDF. Changes apply to the next download." : "Only the super admin can change invoice details, because they appear on legal documents."}</CardDescription>
        </CardHeader>
        <form onSubmit={submit}>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="b-prefix">Invoice number prefix</Label>
              <Input id="b-prefix" required disabled={!canEdit} maxLength={8} pattern="[A-Za-z0-9]{2,8}" className="font-mono uppercase" value={f.invoicePrefix} onChange={(e) => setF({ ...f, invoicePrefix: e.target.value.toUpperCase() })} />
              <p className="text-xs text-muted-foreground">Next invoice looks like <span className="font-mono">{preview}</span></p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-bin">VAT registration (BIN)</Label>
              <Input id="b-bin" disabled={!canEdit} maxLength={30} value={f.vatRegistrationNo} onChange={(e) => setF({ ...f, vatRegistrationNo: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-tl">Trade licence number</Label>
              <Input id="b-tl" disabled={!canEdit} maxLength={40} value={f.tradeLicenseNo} onChange={(e) => setF({ ...f, tradeLicenseNo: e.target.value })} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="b-note">Note at the bottom of invoices</Label>
              <Textarea id="b-note" disabled={!canEdit} rows={2} maxLength={300} className="resize-none" value={f.invoiceNote} onChange={(e) => setF({ ...f, invoiceNote: e.target.value })} />
            </div>
          </CardContent>
          {canEdit && (
            <CardFooter className="mt-6 justify-end border-t pt-6">
              <Button type="submit" disabled={save.isPending}>{save.isPending && <Loader2 className="animate-spin" />} Save invoice settings</Button>
            </CardFooter>
          )}
        </form>
      </Card>
    </div>
  );
}
