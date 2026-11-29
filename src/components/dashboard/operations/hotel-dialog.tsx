import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TourPicker } from "./tour-picker";
import { useSaveHotel } from "@/api/operations";
import { useDivisions } from "@/api/divisions";
import { errorMessage } from "@/lib/api";
import type { Hotel, HotelStatus } from "@/types/api";

const EMPTY = {
  name: "",
  division: "",
  location: "",
  stars: "3",
  ratePerNight: "",
  roomsContracted: "",
  contactName: "",
  contactPhone: "",
  amenities: "",
  image: "",
  status: "active" as HotelStatus,
  contractEndsAt: "",
  tours: [] as string[],
};

export function HotelDialog({ open, hotel, onOpenChange }: { open: boolean; hotel?: Hotel; onOpenChange: (o: boolean) => void }) {
  const save = useSaveHotel();
  const { data: divisions } = useDivisions();
  const [f, setF] = useState(EMPTY);
  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    if (!open) return;
    setF(
      hotel
        ? {
            name: hotel.name,
            division: hotel.division?._id ?? "",
            location: hotel.location,
            stars: String(hotel.stars),
            ratePerNight: String(hotel.ratePerNight),
            roomsContracted: String(hotel.roomsContracted),
            contactName: hotel.contactName ?? "",
            contactPhone: hotel.contactPhone ?? "",
            amenities: hotel.amenities.join(", "),
            image: hotel.image ?? "",
            status: hotel.status,
            contractEndsAt: hotel.contractEndsAt?.slice(0, 10) ?? "",
            tours: hotel.tours.map((t) => t._id),
          }
        : EMPTY,
    );
  }, [open, hotel]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.division) {
      toast.error("Choose a division");
      return;
    }
    try {
      await save.mutateAsync({
        id: hotel?._id,
        ...f,
        stars: Number(f.stars),
        ratePerNight: Number(f.ratePerNight),
        roomsContracted: Number(f.roomsContracted),
        amenities: f.amenities.split(",").map((a) => a.trim()).filter(Boolean),
        image: f.image || undefined,
        contractEndsAt: f.contractEndsAt || undefined,
      });
      toast.success(hotel ? "Hotel updated" : "Hotel added");
      onOpenChange(false);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{hotel ? "Edit hotel" : "Add a partner hotel"}</DialogTitle>
          <DialogDescription>Active hotels linked to a tour are shown to travelers under "Where you'll stay".</DialogDescription>
        </DialogHeader>
        <form id="hotel-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="h-name">Name</Label>
            <Input id="h-name" required maxLength={100} value={f.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Division</Label>
            <Select value={f.division} onValueChange={(v) => set("division", v)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Choose" /></SelectTrigger>
              <SelectContent>{divisions?.data.map((d) => <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="h-loc">Address / area</Label>
            <Input id="h-loc" required maxLength={120} value={f.location} onChange={(e) => set("location", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Stars</Label>
            <Select value={f.stars} onValueChange={(v) => set("stars", v)}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{[1, 2, 3, 4, 5].map((n) => <SelectItem key={n} value={String(n)}>{n} star{n > 1 && "s"}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="h-rate">Contract rate per night (BDT)</Label>
            <Input id="h-rate" required type="number" min={0} value={f.ratePerNight} onChange={(e) => set("ratePerNight", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="h-rooms">Rooms held for us</Label>
            <Input id="h-rooms" required type="number" min={0} value={f.roomsContracted} onChange={(e) => set("roomsContracted", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="h-end">Contract ends</Label>
            <Input id="h-end" type="date" value={f.contractEndsAt} onChange={(e) => set("contractEndsAt", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="h-contact">Contact person</Label>
            <Input id="h-contact" maxLength={80} value={f.contactName} onChange={(e) => set("contactName", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="h-phone">Contact phone</Label>
            <Input id="h-phone" maxLength={20} value={f.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="h-amen">Amenities (comma separated)</Label>
            <Input id="h-amen" value={f.amenities} onChange={(e) => set("amenities", e.target.value)} placeholder="Sea view, Breakfast, Wi-Fi" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="h-img">Photo URL (optional, https)</Label>
            <Input id="h-img" type="url" value={f.image} onChange={(e) => set("image", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select value={f.status} onValueChange={(v) => set("status", v as HotelStatus)}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="paused">Paused (hidden from travelers)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Tours that stay here</Label>
            <TourPicker value={f.tours} onChange={(v) => set("tours", v)} />
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" form="hotel-form" disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />} {hotel ? "Save changes" : "Add hotel"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
