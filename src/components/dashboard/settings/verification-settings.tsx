import { useEffect, useState } from "react";
import { Link } from "react-router";
import { IdCard, Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminSettings, useSaveVerification } from "@/api/settings";
import type { VerificationMode } from "@/api/identity";
import { errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

const OPTIONS: { value: VerificationMode; title: string; text: string; icon: typeof IdCard }[] = [
  { value: "off", title: "Off", text: "No ID check. Travelers book with just their profile.", icon: ShieldOff },
  { value: "optional", title: "Optional", text: "Travelers can verify for a badge; booking doesn't need it.", icon: IdCard },
  { value: "required", title: "Required for every tour", text: "Nobody can book until their NID and selfie are approved.", icon: ShieldCheck },
];

/** Admin-only switch for how the NID + selfie check is used. */
export function VerificationSettings() {
  const { data, isLoading } = useAdminSettings();
  const save = useSaveVerification();
  const current = data?.verification?.mode ?? "optional";
  const [mode, setMode] = useState<VerificationMode>(current);
  useEffect(() => setMode(current), [current]);

  const submit = async () => {
    try {
      await save.mutateAsync(mode);
      toast.success("ID verification setting saved", {
        description: mode === "required" ? "Unverified travelers will be asked to verify before booking." : undefined,
      });
    } catch (e) {
      toast.error("Couldn't save", { description: errorMessage(e) });
    }
  };

  if (isLoading) return <Skeleton className="h-80 rounded-xl" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle>ID verification</CardTitle>
        <CardDescription>
          Travelers upload both sides of their NID and a selfie, and your team approves them on the{" "}
          <Link to="/admin/verifications" className="font-medium text-primary hover:underline">
            ID verification
          </Link>{" "}
          page.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div role="radiogroup" aria-label="ID verification mode" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={mode === o.value}
              onClick={() => setMode(o.value)}
              className={cn(
                "flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition-colors",
                mode === o.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/40",
              )}
            >
              <o.icon className={cn("size-5", mode === o.value ? "text-primary" : "text-muted-foreground")} />
              <span className="font-medium">{o.title}</span>
              <span className="text-xs text-muted-foreground">{o.text}</span>
            </button>
          ))}
        </div>
        {mode === "required" && current !== "required" && (
          <p className="mt-4 rounded-xl bg-warning/10 p-3 text-sm text-warning">
            Travelers who haven't verified yet won't be able to book until they do. Bookings already made are not affected.
          </p>
        )}
      </CardContent>
      <CardFooter className="justify-end border-t pt-6">
        <Button onClick={submit} disabled={save.isPending || mode === current}>
          {save.isPending && <Loader2 className="animate-spin" />} Save
        </Button>
      </CardFooter>
    </Card>
  );
}
