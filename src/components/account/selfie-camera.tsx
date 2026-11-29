import { useEffect, useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { captureFrame } from "@/lib/image";

/** Opens the front camera and returns one still photo. Falls back to a message when there is no camera. */
export function SelfieCamera({ open, onOpenChange, onCapture }: { open: boolean; onOpenChange: (o: boolean) => void; onCapture: (file: File) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    let cancelled = false;
    setError("");
    setReady(false);
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 } }, audio: false })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (video.current) {
          video.current.srcObject = s;
          void video.current.play().then(() => setReady(true));
        }
      })
      .catch(() => setError("We couldn't open your camera. Allow camera access in your browser, or upload a selfie photo instead."));
    if (!navigator.mediaDevices) setError("This browser can't open the camera. Upload a selfie photo instead.");
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open]);

  const snap = async () => {
    if (!video.current) return;
    const file = await captureFrame(video.current);
    if (file) {
      onCapture(file);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Take a selfie</DialogTitle>
          <DialogDescription>Face the camera in good light, without sunglasses or a cap.</DialogDescription>
        </DialogHeader>
        {error ? (
          <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">{error}</p>
        ) : (
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ink">
            {/* mirrored like a mirror, which is what people expect from a front camera */}
            <video ref={video} playsInline muted className="size-full -scale-x-100 object-cover" />
            <div className="pointer-events-none absolute inset-[12%_22%] rounded-[50%] border-2 border-dashed border-white/70" aria-hidden />
            {!ready && <Loader2 className="absolute inset-0 m-auto size-6 animate-spin text-white" />}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={snap} disabled={!ready || !!error}>
            <Camera /> Capture
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
