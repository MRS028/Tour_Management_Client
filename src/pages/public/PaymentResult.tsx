import { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, CircleSlash, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/public/section-heading";
import { formatBDT } from "@/lib/format";
import { InvoiceButton } from "@/components/invoice-button";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";

type Outcome = "success" | "fail" | "cancel";

const CONTENT: Record<Outcome, { icon: typeof CheckCircle2; tone: string; title: string; text: string }> = {
  success: {
    icon: CheckCircle2,
    tone: "bg-success/10 text-success",
    title: "Payment successful!",
    text: "Your booking is confirmed. We've saved it to your account — have a wonderful trip.",
  },
  fail: {
    icon: XCircle,
    tone: "bg-destructive/10 text-destructive",
    title: "Payment failed",
    text: "No money was taken. Your booking is saved, so you can try paying again from My bookings.",
  },
  cancel: {
    icon: CircleSlash,
    tone: "bg-warning/10 text-warning",
    title: "Payment cancelled",
    text: "You cancelled the payment. Your booking is saved — pay any time from My bookings.",
  },
};

/** Landing page for SSLCommerz redirects: /payment/success | /payment/fail | /payment/cancel */
export default function PaymentResult({ outcome }: { outcome: Outcome }) {
  usePageMeta({ title: "Payment", noindex: true });
  const [params] = useSearchParams();
  const qc = useQueryClient();
  const c = CONTENT[outcome];
  const amount = Number(params.get("amount"));
  const transactionId = params.get("transactionId");
  const serverMessage = params.get("message");
  const bookingId = params.get("bookingId");

  // the booking status changed on the server — refresh cached lists
  useEffect(() => {
    qc.invalidateQueries({ queryKey: ["bookings"] });
  }, [qc]);

  return (
    <Container className="flex min-h-[75vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center shadow-xl shadow-slate-900/5">
        <span className={cn("mx-auto flex size-16 items-center justify-center rounded-full", c.tone)}>
          <c.icon className="size-8" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">{c.title}</h1>
        <p className="mt-2 text-sm text-pretty text-muted-foreground">{c.text}</p>
        {serverMessage && outcome !== "success" && <p className="mt-2 text-xs text-muted-foreground">Reason: {serverMessage}</p>}

        {(amount > 0 || transactionId) && (
          <dl className="mt-6 space-y-2 rounded-xl bg-muted/50 p-4 text-left text-sm">
            {amount > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="tabular font-semibold">{formatBDT(amount)}</dd>
              </div>
            )}
            {transactionId && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Transaction</dt>
                <dd className="truncate font-mono text-xs">{transactionId}</dd>
              </div>
            )}
          </dl>
        )}

        {outcome === "success" && bookingId && (
          <div className="mt-4">
            <InvoiceButton bookingId={bookingId} size="default" variant="outline" label="Download invoice (PDF)" />
          </div>
        )}

        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <Button asChild>
            <Link to="/account/bookings">{outcome === "success" ? "View my bookings" : "Try again"}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/tours">Browse tours</Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}

export const PaymentSuccess = () => <PaymentResult outcome="success" />;
export const PaymentFail = () => <PaymentResult outcome="fail" />;
export const PaymentCancel = () => <PaymentResult outcome="cancel" />;
