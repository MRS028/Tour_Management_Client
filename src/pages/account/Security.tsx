import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { PasswordInput } from "@/components/auth/password-input";
import { useChangePassword } from "@/api/users";
import { useAuth } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/api";

const makeSchema = (needsCurrent: boolean) =>
  z
    .object({
      oldPassword: needsCurrent ? z.string().min(1, "Enter your current password") : z.string().optional(),
      newPassword: z
        .string()
        .min(8, "Use at least 8 characters")
        .max(50)
        .regex(/[a-z]/, "Add a lowercase letter")
        .regex(/[A-Z]/, "Add an uppercase letter")
        .regex(/\d/, "Add a number"),
      confirm: z.string(),
    })
    .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "Passwords do not match" })
    .refine((v) => !v.oldPassword || v.oldPassword !== v.newPassword, { path: ["newPassword"], message: "Choose a different password" });

export default function Security() {
  const { user } = useAuth();
  const change = useChangePassword();
  // Google-only accounts have no password yet, so they don't need the current one
  const hasPassword = user?.auths?.some((a) => a.provider === "credentials") ?? true;
  const schema = makeSchema(hasPassword);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { oldPassword: "", newPassword: "", confirm: "" } });

  const submit = form.handleSubmit(async (v) => {
    try {
      await change.mutateAsync({ oldPassword: v.oldPassword || undefined, newPassword: v.newPassword });
      toast.success(hasPassword ? "Password changed" : "Password set — you can now sign in with email too");
      form.reset();
    } catch (e) {
      const message = errorMessage(e);
      if (/current password/i.test(message)) form.setError("oldPassword", { message });
      else toast.error(message);
    }
  });

  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>{hasPassword ? "Change password" : "Set a password"}</CardTitle>
        <CardDescription>
          {hasPassword ? "Use a strong password you don't use anywhere else." : "You signed up with Google. Add a password to also sign in with your email."}
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={submit} noValidate>
          <CardContent className="grid max-w-md gap-4">
            {hasPassword && (
              <FormField control={form.control} name="oldPassword" render={({ field }) => (
                <FormItem>
                  <FormLabel>Current password</FormLabel>
                  <FormControl><PasswordInput autoComplete="current-password" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            )}
            <FormField control={form.control} name="newPassword" render={({ field }) => (
              <FormItem>
                <FormLabel>New password</FormLabel>
                <FormControl><PasswordInput autoComplete="new-password" {...field} /></FormControl>
                <FormDescription>8+ characters with an uppercase letter, a lowercase letter and a number.</FormDescription>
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
          </CardContent>
          <CardFooter className="mt-6 justify-end border-t">
            <Button type="submit" disabled={change.isPending}>
              {change.isPending && <Loader2 className="animate-spin" />} {hasPassword ? "Update password" : "Set password"}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
