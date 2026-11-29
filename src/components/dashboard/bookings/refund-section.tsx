import { useState } from "react";
import { Loader2, RefreshCw, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRefreshRefund, useRefundBooking } from "@/api/bookings";
import { errorMessage } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Booking } from "@/types/api";

const REFUND_LABEL = { processing: "Refund processing", refunded: "Refunded to customer", cancelled: "Refund cancelled by bank" } as const;

/** Admin: start an SSLCommerz refund for a paid booking, or check one that's in progress. */
export function RefundSection({ booking }: { booking: Booking }) {
  const payment = booking.payment;
  const refund = useRefundBooking();
  const refresh = useRefreshRefund();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [remarks, setRemarks] = useState("");

  if (!payment) return null;

  if (payment.refund) {
    return (
      <div className="space-y-2 rounded-xl border bg-muted/40 p-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="font-medium">{REFUND_LABEL[payment.refund.status] ?? payment.refund.status}</span>
          <span className="tabular font-semibold">{formatBDT(payment.refund.amount)}</span>
        </div>
        <div className="text-xs text-muted-foreground">
          Started {formatDate(payment.refund.requestedAt)}
          {payment.refund.refundedOn && ` · completed ${formatDate(payment.refund.refundedOn)}`}
        </div>
        {payment.refund.status === "processing" && (
          <Button
            size="sm"
            variant="outline"
            disabled={refresh.isPending}
            onClick={async () => {
              try {
                const res = await refresh.mutateAsync(booking._id);
                toast.success(res.message);
              } catch (e) {
                toast.error(errorMessage(e));
              }
            }}
          >
            {refresh.isPending ? <Loader2 className="animate-spin" /> : <RefreshCw />} Check status
          </Button>
        )}
      </div>
    );
  }

  if (payment.status !== "paid") return null;

  const submit = async () => {
    const value = amount.trim() ? Number(amount) : undefined;
    if (value !== undefined && (!Number.isFinite(value) || value <= 0 || value > payment.amount)) {
      toast.error(`Enter an amount between 1 and ${payment.amount}`);
      return;
    }
    try {
      await refund.mutateAsync({ id: booking._id, amount: value, remarks: remarks.trim() || "Booking cancelled" });
      toast.success("Refund started", { description: "The booking is cancelled and the traveler has been emailed." });
      setOpen(false);
    } catch (e) {
      toast.error("Refund failed", { description: errorMessage(e) });
    }
  };

  return (
    <>
      <Button variant="outline" className="w-full text-destructive hover:text-destructive" onClick={() => setOpen(true)}>
        <Undo2 /> Refund payment
      </Button>

      <Dialog open={open} onOpenChange={(o) => !refund.isPending && setOpen(o)}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Refund this booking?</DialogTitle>
            <DialogDescription>
              The money goes back through SSLCommerz to the card or wallet that paid, and the booking is cancelled (unless the trip is already completed). This can't be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="refund-amount">Amount (BDT)</Label>
              <Input
                id="refund-amount"
                type="number"
                min={1}
                max={payment.amount}
                placeholder={`${payment.amount} (full refund)`}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Leave empty for a full refund of {formatBDT(payment.amount)}.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="refund-reason">Reason</Label>
              <Textarea id="refund-reason" rows={3} maxLength={200} className="resize-none" placeholder="e.g. Tour cancelled due to weather" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" disabled={refund.isPending} onClick={() => setOpen(false)}>Keep payment</Button>
            <Button variant="destructive" disabled={refund.isPending} onClick={submit}>
              {refund.isPending && <Loader2 className="animate-spin" />} Refund {amount.trim() ? formatBDT(Number(amount) || 0) : formatBDT(payment.amount)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
