import { useEffect, useState } from "react";
import { BadgeCheck, Camera, Clock, IdCard, ImagePlus, Loader2, Lock, ShieldAlert, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { SelfieCamera } from "@/components/account/selfie-camera";
import { useMyIdentity, useSubmitIdentity } from "@/api/identity";
import { useAuth } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { shrinkImage } from "@/lib/image";
import { cn } from "@/lib/utils";

type Slot = "nidFront" | "nidBack" | "selfie";
const SLOTS: { key: Slot; label: string; hint: string }[] = [
  { key: "nidFront", label: "NID — front", hint: "Photo side, all four corners visible" },
  { key: "nidBack", label: "NID — back", hint: "Barcode side, text readable" },
  { key: "selfie", label: "Selfie", hint: "Your face, clearly lit" },
];

/** Account → ID verification: NID front/back + a selfie, reviewed by the team. */
export default function Verification() {
  const { data, isLoading } = useMyIdentity();
  const { user, refreshUser } = useAuth();
  const submit = useSubmitIdentity();
  const [files, setFiles] = useState<Partial<Record<Slot, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<Slot, string>>>({});
  const [nid, setNid] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);

  // keep the signed-in user's badge / booking check in step with the latest status
  useEffect(() => {
    if (data && data.status !== (user?.identity?.status ?? "none")) void refreshUser();
  }, [data, user?.identity?.status, refreshUser]);

  // free the preview URLs when they change or the page closes
  useEffect(() => () => Object.values(previews).forEach((u) => u && URL.revokeObjectURL(u)), [previews]);

  const setFile = async (slot: Slot, file?: File | null) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return toast.error("Please choose a JPEG, PNG or WebP photo");
    const small = await shrinkImage(file);
    if (small.size > 5 * 1024 * 1024) return toast.error("That photo is too large (5 MB max)");
    setFiles((f) => ({ ...f, [slot]: small }));
    setPreviews((p) => ({ ...p, [slot]: URL.createObjectURL(small) }));
  };

  const clear = (slot: Slot) => {
    setFiles((f) => ({ ...f, [slot]: undefined }));
    setPreviews((p) => ({ ...p, [slot]: undefined }));
  };

  const cleanNid = nid.replace(/[\s-]/g, "");
  const nidOk = /^(\d{10}|\d{13}|\d{17})$/.test(cleanNid);
  const ready = nidOk && files.nidFront && files.nidBack && files.selfie;

  const send = async () => {
    if (!ready) return;
    try {
      await submit.mutateAsync({ nidNumber: cleanNid, nidFront: files.nidFront!, nidBack: files.nidBack!, selfie: files.selfie! });
      setFiles({});
      setPreviews({});
      setNid("");
      toast.success("Sent for review", { description: "We'll notify you as soon as it's checked — usually within a few hours." });
    } catch (e) {
      toast.error("Couldn't send your ID", { description: errorMessage(e) });
    }
  };

  if (isLoading || !data) return <Skeleton className="h-96 rounded-xl" />;

  if (data.mode === "off" && data.status === "none") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>ID verification</CardTitle>
          <CardDescription>ID verification isn't needed at the moment. You can book any tour with just your profile details.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const canSubmit = data.status === "none" || data.status === "rejected";

  return (
    <div className="space-y-6">
      <StatusCard status={data.status} mode={data.mode} nid={data.nidNumber} submittedAt={data.submittedAt} reviewedAt={data.reviewedAt} reason={data.rejectionReason} />

      {canSubmit && (
        <Card>
          <CardHeader>
            <CardTitle>{data.status === "rejected" ? "Send your ID again" : "Verify your ID"}</CardTitle>
            <CardDescription>
              {data.mode === "required"
                ? "We need to check every traveler's ID before booking, as hotels and checkposts ask for it."
                : "Optional, but verified travelers get a badge and faster check-in on the day."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="max-w-xs space-y-1.5">
              <Label htmlFor="nid">NID number</Label>
              <Input id="nid" inputMode="numeric" autoComplete="off" placeholder="10, 13 or 17 digits" value={nid} onChange={(e) => setNid(e.target.value)} aria-invalid={!!nid && !nidOk} />
              {nid && !nidOk && <p className="text-xs text-destructive">NID numbers have 10, 13 or 17 digits</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {SLOTS.map((s) => (
                <div key={s.key} className="space-y-1.5">
                  <div className="text-sm font-medium">{s.label}</div>
                  {previews[s.key] ? (
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
                      <img src={previews[s.key]} alt={s.label} className="size-full object-cover" />
                      <button
                        type="button"
                        onClick={() => clear(s.key)}
                        className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-background/90 shadow-sm hover:bg-background"
                        aria-label={`Remove ${s.label}`}
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed text-center text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary/5">
                      {s.key === "selfie" ? <Camera className="size-5" /> : <ImagePlus className="size-5" />}
                      <span className="px-3">{s.hint}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        // phones open the right camera directly
                        capture={s.key === "selfie" ? "user" : "environment"}
                        className="sr-only"
                        onChange={(e) => {
                          void setFile(s.key, e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                  {s.key === "selfie" && !previews.selfie && (
                    <Button type="button" variant="ghost" size="sm" className="w-full" onClick={() => setCameraOpen(true)}>
                      <Camera /> Use webcam
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <p className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
              <Lock className="mt-0.5 size-3.5 shrink-0" />
              Your photos are stored privately — there's no public link to them. Only our verification team can open them, and every view is logged.
            </p>
          </CardContent>
          <CardFooter className="justify-end border-t">
            <Button onClick={send} disabled={!ready || submit.isPending}>
              {submit.isPending ? <Loader2 className="animate-spin" /> : <IdCard />}
              {submit.isPending ? "Uploading…" : "Send for review"}
            </Button>
          </CardFooter>
        </Card>
      )}

      <SelfieCamera open={cameraOpen} onOpenChange={setCameraOpen} onCapture={(f) => void setFile("selfie", f)} />
    </div>
  );
}

function StatusCard({
  status,
  mode,
  nid,
  submittedAt,
  reviewedAt,
  reason,
}: {
  status: string;
  mode: string;
  nid?: string;
  submittedAt?: string;
  reviewedAt?: string;
  reason?: string;
}) {
  const view = {
    none: { icon: IdCard, tone: "bg-muted text-muted-foreground", title: "Not verified yet", text: mode === "required" ? "You'll need to verify your ID before you can book." : "Verifying is optional." },
    pending: { icon: Clock, tone: "bg-warning/15 text-warning", title: "Waiting for review", text: `Sent ${submittedAt ? formatDate(submittedAt) : ""}. We usually check within a few hours.` },
    approved: { icon: BadgeCheck, tone: "bg-success/15 text-success", title: "Your ID is verified", text: `Checked ${reviewedAt ? formatDate(reviewedAt) : ""}. Nothing else to do.` },
    rejected: { icon: ShieldAlert, tone: "bg-destructive/10 text-destructive", title: "We couldn't verify your ID", text: reason ? `Reason: ${reason}` : "Please send clearer photos." },
  }[status as "none"] ?? { icon: IdCard, tone: "bg-muted", title: status, text: "" };

  return (
    <Card>
      <CardContent className="flex items-start gap-4">
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", view.tone)}>
          <view.icon className="size-5" />
        </span>
        <div className="min-w-0">
          <div className="font-medium">{view.title}</div>
          <p className="text-sm text-muted-foreground">{view.text}</p>
          {nid && status !== "none" && <p className="mt-1 font-mono text-xs text-muted-foreground">NID {nid}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
