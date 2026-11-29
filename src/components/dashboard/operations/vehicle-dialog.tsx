import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TourPicker } from "./tour-picker";
import { useSaveVehicle } from "@/api/operations";
import { errorMessage } from "@/lib/api";
import { VEHICLE_TYPES, type Vehicle, type VehicleStatus, type VehicleType } from "@/types/api";

const EMPTY = { name: "", type: "AC coach" as VehicleType, plate: "", capacity: "", driverName: "", driverPhone: "", base: "", status: "available" as VehicleStatus, nextServiceAt: "", notes: "", tours: [] as string[] };

/** Add or edit a vehicle. `vehicle` null = closed, undefined-ish "new" = add. */
export function VehicleDialog({ open, vehicle, onOpenChange }: { open: boolean; vehicle?: Vehicle; onOpenChange: (o: boolean) => void }) {
  const save = useSaveVehicle();
  const [f, setF] = useState(EMPTY);
  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    if (!open) return;
    setF(
      vehicle
        ? {
            name: vehicle.name,
            type: vehicle.type,
            plate: vehicle.plate,
            capacity: String(vehicle.capacity),
            driverName: vehicle.driverName ?? "",
            driverPhone: vehicle.driverPhone ?? "",
            base: vehicle.base,
            status: vehicle.status,
            nextServiceAt: vehicle.nextServiceAt?.slice(0, 10) ?? "",
            notes: vehicle.notes ?? "",
            tours: vehicle.tours.map((t) => t._id),
          }
        : EMPTY,
    );
  }, [open, vehicle]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save.mutateAsync({ id: vehicle?._id, ...f, capacity: Number(f.capacity), nextServiceAt: f.nextServiceAt || undefined });
      toast.success(vehicle ? "Vehicle updated" : "Vehicle added");
      onOpenChange(false);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{vehicle ? "Edit vehicle" : "Add a vehicle"}</DialogTitle>
          <DialogDescription>Link it to the tours it usually runs so departures show their seat coverage.</DialogDescription>
        </DialogHeader>
        <form id="vehicle-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="v-name">Name</Label>
            <Input id="v-name" required maxLength={80} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Green Line coach 3" />
          </div>
          <div className="space-y-1.5">
            <Label>Type</Label>
            <Select value={f.type} onValueChange={(v) => set("type", v as VehicleType)}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{VEHICLE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-seats">Seats</Label>
            <Input id="v-seats" required type="number" min={1} max={200} value={f.capacity} onChange={(e) => set("capacity", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-plate">Registration / plate</Label>
            <Input id="v-plate" required maxLength={40} value={f.plate} onChange={(e) => set("plate", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-base">Based in</Label>
            <Input id="v-base" required maxLength={80} value={f.base} onChange={(e) => set("base", e.target.value)} placeholder="e.g. Dhaka (Arambagh)" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-driver">Driver / captain</Label>
            <Input id="v-driver" maxLength={80} value={f.driverName} onChange={(e) => set("driverName", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-phone">Driver phone</Label>
            <Input id="v-phone" maxLength={20} value={f.driverPhone} onChange={(e) => set("driverPhone", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select value={f.status} onValueChange={(v) => set("status", v as VehicleStatus)}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="on_trip">On a trip</SelectItem>
                <SelectItem value="maintenance">In maintenance</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-service">Next service</Label>
            <Input id="v-service" type="date" value={f.nextServiceAt} onChange={(e) => set("nextServiceAt", e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Tours it runs</Label>
            <TourPicker value={f.tours} onChange={(v) => set("tours", v)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="v-notes">Notes</Label>
            <Textarea id="v-notes" rows={2} maxLength={500} className="resize-none" value={f.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" form="vehicle-form" disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />} {vehicle ? "Save changes" : "Add vehicle"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
