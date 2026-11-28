import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Laptop, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";

// mirrors the backend rule: 8+ chars with upper, lower and a number
const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[a-z]/, "Add a lowercase letter")
      .regex(/[A-Z]/, "Add an uppercase letter")
      .regex(/\d/, "Add a number"),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "Passwords do not match" })
  .refine((v) => v.next !== v.current, { path: ["next"], message: "New password must be different" });

type PasswordValues = z.infer<typeof passwordSchema>;

const SESSIONS = [
  { id: "s1", device: "Chrome on Windows", location: "London, UK", current: true, icon: Laptop },
  { id: "s2", device: "Safari on iPhone", location: "London, UK", current: false, icon: Smartphone },
  { id: "s3", device: "Firefox on macOS", location: "Athens, Greece", current: false, icon: Laptop },
];

export function SecuritySettings() {
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessions, setSessions] = useState(SESSIONS);
  const [signOutAll, setSignOutAll] = useState(false);
  const form = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema), defaultValues: { current: "", next: "", confirm: "" } });

  const passwordField = (name: keyof PasswordValues, label: string, description?: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input type="password" autoComplete={name === "current" ? "current-password" : "new-password"} {...field} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl shadow-none">
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>You will stay signed in on this device.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(() => {
              toast.success("Password updated");
              form.reset();
            })}
          >
            <CardContent className="grid items-start gap-4 md:grid-cols-3">
              {passwordField("current", "Current password")}
              {passwordField("next", "New password", "8+ characters with upper, lower and a number.")}
              {passwordField("confirm", "Confirm new password")}
            </CardContent>
            <CardFooter className="mt-6 justify-end border-t">
              <Button type="submit">Update password</Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Card className="rounded-2xl shadow-none">
        <CardContent className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <Label htmlFor="2fa">Two-factor authentication</Label>
            <p className="text-sm text-muted-foreground">Require a code from your authenticator app when signing in.</p>
          </div>
          <Switch
            id="2fa"
            checked={twoFactor}
            onCheckedChange={(on) => {
              setTwoFactor(on);
              if (on) toast.success("Two-factor authentication enabled");
              else toast.warning("Two-factor authentication disabled", { description: "Your account is less protected." });
            }}
          />
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-none">
        <CardHeader>
          <CardTitle>Active sessions</CardTitle>
          <CardDescription>Devices currently signed in to your account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {sessions.map((s) => (
            <div key={s.id} className="flex items-center gap-3 rounded-xl border p-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <s.icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">
                  {s.device}
                  {s.current && <span className="ml-2 text-xs font-normal text-success">This device</span>}
                </div>
                <div className="text-xs text-muted-foreground">{s.location}</div>
              </div>
              {!s.current && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSessions((prev) => prev.filter((x) => x.id !== s.id));
                    toast.success("Session signed out", { description: s.device });
                  }}
                >
                  Sign out
                </Button>
              )}
            </div>
          ))}
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button variant="outline" disabled={sessions.length <= 1} onClick={() => setSignOutAll(true)}>
            Sign out of all other sessions
          </Button>
        </CardFooter>
      </Card>

      <ConfirmDialog
        open={signOutAll}
        onOpenChange={setSignOutAll}
        title="Sign out everywhere else?"
        description="All other devices will need to sign in again."
        confirmLabel="Sign out"
        onConfirm={() => {
          setSessions((prev) => prev.filter((s) => s.current));
          setSignOutAll(false);
          toast.success("Signed out of all other sessions");
        }}
      />
    </div>
  );
}
