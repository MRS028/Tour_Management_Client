import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { TourPicker } from "@/components/dashboard/operations/tour-picker";
import { useSaveCoupon } from "@/api/coupons";
import { useDivisions } from "@/api/divisions";
import { errorMessage } from "@/lib/api";
import type { Coupon, CouponType } from "@/types/api";

const EMPTY = {
  code: "",
  title: "",
  description: "",
  type: "percent" as CouponType,
  value: "",
  maxDiscount: "",
  minSpend: "",
  startsAt: "",
  endsAt: "",
  usageLimit: "",
  perUserLimit: "1",
  tours: [] as string[],
  divisions: [] as string[],
  isPublic: true,
  active: true,
};

const num = (v: string) => (v.trim() === "" ? null : Number(v));

export function CouponDialog({ open, coupon, onOpenChange }: { open: boolean; coupon?: Coupon; onOpenChange: (o: boolean) => void }) {
  const save = useSaveCoupon();
  const { data: divisions } = useDivisions();
  const [f, setF] = useState(EMPTY);
  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    if (!open) return;
    setF(
      coupon
        ? {
            code: coupon.code,
            title: coupon.title,
            description: coupon.description ?? "",
            type: coupon.type,
            value: String(coupon.value),
            maxDiscount: coupon.maxDiscount ? String(coupon.maxDiscount) : "",
            minSpend: coupon.minSpend ? String(coupon.minSpend) : "",
            startsAt: coupon.startsAt?.slice(0, 10) ?? "",
            endsAt: coupon.endsAt?.slice(0, 10) ?? "",
            usageLimit: coupon.usageLimit ? String(coupon.usageLimit) : "",
            perUserLimit: String(coupon.perUserLimit ?? 1),
            tours: coupon.tours.map((t) => t._id),
            divisions: coupon.divisions.map((d) => d._id),
            isPublic: coupon.isPublic,
            active: coupon.active,
          }
        : EMPTY,
    );
  }, [open, coupon]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save.mutateAsync({
        id: coupon?._id,
        code: f.code.trim().toUpperCase(),
        title: f.title,
        description: f.description,
        type: f.type,
        value: Number(f.value),
        maxDiscount: f.type === "percent" ? (num(f.maxDiscount) as number) : (null as unknown as number),
        minSpend: num(f.minSpend) as number,
        usageLimit: num(f.usageLimit) as number,
        perUserLimit: Number(f.perUserLimit) || 1,
        // end date counts the whole day
        startsAt: (f.startsAt ? new Date(`${f.startsAt}T00:00:00`).toISOString() : null) as unknown as string,
        endsAt: (f.endsAt ? new Date(`${f.endsAt}T23:59:59`).toISOString() : null) as unknown as string,
        tours: f.tours,
        divisions: f.divisions,
        isPublic: f.isPublic,
        active: f.active,
      });
      toast.success(coupon ? "Offer updated" : "Offer created");
      onOpenChange(false);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const toggleDivision = (id: string) => set("divisions", f.divisions.includes(id) ? f.divisions.filter((x) => x !== id) : [...f.divisions, id]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{coupon ? "Edit offer" : "New offer"}</DialogTitle>
          <DialogDescription>Travelers type the code in the booking panel. The discount is checked and applied on the server.</DialogDescription>
        </DialogHeader>
        <form id="coupon-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="c-code">Code</Label>
            <Input id="c-code" required pattern="[A-Za-z0-9-]{3,20}" title="3–20 letters, numbers or dashes" className="font-mono uppercase" value={f.code} onChange={(e) => set("code", e.target.value.toUpperCase())} placeholder="WINTER15" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-title">Title</Label>
            <Input id="c-title" required maxLength={80} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="Winter in the hills" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="c-desc">Description (shown on the Offers page)</Label>
            <Textarea id="c-desc" rows={2} maxLength={300} className="resize-none" value={f.description} onChange={(e) => set("description", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Discount type</Label>
            <Select value={f.type} onValueChange={(v) => set("type", v as CouponType)}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="percent">Percent off</SelectItem>
                <SelectItem value="fixed">Fixed amount off (BDT)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-value">{f.type === "percent" ? "Percent (1–90)" : "Amount off (BDT)"}</Label>
            <Input id="c-value" required type="number" min={1} max={f.type === "percent" ? 90 : undefined} value={f.value} onChange={(e) => set("value", e.target.value)} />
          </div>
          {f.type === "percent" && (
            <div className="space-y-1.5">
              <Label htmlFor="c-cap">Maximum discount (BDT, optional)</Label>
              <Input id="c-cap" type="number" min={1} value={f.maxDiscount} onChange={(e) => set("maxDiscount", e.target.value)} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="c-min">Minimum booking (BDT, optional)</Label>
            <Input id="c-min" type="number" min={0} value={f.minSpend} onChange={(e) => set("minSpend", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-start">Starts (optional)</Label>
            <Input id="c-start" type="date" value={f.startsAt} onChange={(e) => set("startsAt", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-end">Ends (optional)</Label>
            <Input id="c-end" type="date" value={f.endsAt} onChange={(e) => set("endsAt", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-limit">Total uses (optional)</Label>
            <Input id="c-limit" type="number" min={1} value={f.usageLimit} onChange={(e) => set("usageLimit", e.target.value)} placeholder="Unlimited" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-per">Uses per traveler</Label>
            <Input id="c-per" type="number" min={1} value={f.perUserLimit} onChange={(e) => set("perUserLimit", e.target.value)} />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label>Only for these divisions (leave empty for all)</Label>
            <div className="flex flex-wrap gap-2">
              {divisions?.data.map((d) => (
                <label key={d._id} className="flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm hover:bg-muted">
                  <Checkbox checked={f.divisions.includes(d._id)} onCheckedChange={() => toggleDivision(d._id)} /> {d.name}
                </label>
              ))}
            </div>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>…or only these tours</Label>
            <TourPicker value={f.tours} onChange={(v) => set("tours", v)} />
          </div>

          <label className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm sm:col-span-2">
            <span>
              <span className="font-medium">Show on the Offers page</span>
              <span className="block text-muted-foreground">Off = a private code that works only when someone types it</span>
            </span>
            <Switch checked={f.isPublic} onCheckedChange={(v) => set("isPublic", v)} />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm sm:col-span-2">
            <span className="font-medium">Active</span>
            <Switch checked={f.active} onCheckedChange={(v) => set("active", v)} />
          </label>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" form="coupon-form" disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />} {coupon ? "Save changes" : "Create offer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
