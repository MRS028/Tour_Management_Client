import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, CheckCircle2, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { AuthLayout } from "@/components/auth/auth-layout";
import { PasswordInput } from "@/components/auth/password-input";
import { api, ApiError, errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";

const RULES = [
  { label: "8+ characters", test: (v: string) => v.length >= 8 },
  { label: "Uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "Lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { label: "Number", test: (v: string) => /\d/.test(v) },
];

const schema = z
  .object({
    password: z.string().max(50).refine((v) => RULES.every((r) => r.test(v)), "Password doesn't meet all the requirements."),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match." });

/** Opened from the emailed link: /reset-password?uid=…&token=… */
export default function ResetPassword() {
  usePageMeta({ title: "Reset password", noindex: true });
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const userId = params.get("uid") ?? "";
  const token = params.get("token") ?? "";
  const [done, setDone] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(!userId || !token ? "This reset link is incomplete." : null);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { password: "", confirm: "" } });
  const password = form.watch("password");

  const submit = form.handleSubmit(async ({ password }) => {
    try {
      const res = await api<{ email: string }>("/auth/set-new-password", { method: "POST", body: { userId, token, newPassword: password } });
      setDone(true);
      toast.success("Password updated");
      window.setTimeout(() => navigate("/login", { replace: true, state: { email: res.data.email } }), 1500);
    } catch (e) {
      if (e instanceof ApiError && e.code === "RESET_INVALID") setLinkError(e.message);
      else toast.error(errorMessage(e));
    }
  });

  if (linkError) {
    return (
      <AuthLayout title="Link not valid" description={linkError}>
        <Button asChild className="w-full">
          <Link to="/forgot-password">Request a new link</Link>
        </Button>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout title="Password updated" description="Taking you to sign in…">
        <div className="flex justify-center rounded-2xl border bg-card p-8">
          <span className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="size-7" />
          </span>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Choose a new password" description="Make it something you don't use anywhere else.">
      <Form {...form}>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <FormField control={form.control} name="password" render={({ field }) => (
            <FormItem>
              <FormLabel>New password</FormLabel>
              <FormControl><PasswordInput autoComplete="new-password" autoFocus {...field} /></FormControl>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1 text-xs">
                {RULES.map((r) => {
                  const ok = r.test(password ?? "");
                  return (
                    <li key={r.label} className={cn("flex items-center gap-1.5", ok ? "text-success" : "text-muted-foreground")}>
                      {ok ? <Check className="size-3.5" /> : <X className="size-3.5 opacity-50" />} {r.label}
                    </li>
                  );
                })}
              </ul>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="confirm" render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm new password</FormLabel>
              <FormControl><PasswordInput autoComplete="new-password" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="animate-spin" />} Update password
          </Button>
        </form>
      </Form>
    </AuthLayout>
  );
}
