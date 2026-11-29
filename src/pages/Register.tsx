import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router";
import { Check, Loader2, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { AuthLayout } from "@/components/auth/auth-layout";
import { PasswordInput } from "@/components/auth/password-input";
import { GoogleButton } from "@/components/auth/google-button";
import { OrDivider } from "@/components/auth/or-divider";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";

// rules mirror Backend/src/app/modules/user/user.validation.ts
const PASSWORD_RULES = [
  { label: "8+ characters", test: (v: string) => v.length >= 8 },
  { label: "Uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "Lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { label: "Number", test: (v: string) => /\d/.test(v) },
];

const registerFormSchema = z
  .object({
    name: z.string().trim().min(2, { message: "Name must be at least 2 characters." }).max(50),
    email: z.email({ message: "Please enter a valid email address." }),
    phone: z
      .string()
      .trim()
      .regex(/^(\+8801\d{9}|01\d{9})$/, { message: "Use 01XXXXXXXXX or +8801XXXXXXXXX" })
      .or(z.literal("")),
    password: z
      .string()
      .max(50)
      .refine((v) => PASSWORD_RULES.every((r) => r.test(v)), { message: "Password doesn't meet all the requirements." }),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((val) => val === true, { message: "You must accept the terms and conditions." }),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

type RegisterFormValues = z.infer<typeof registerFormSchema>;

export function RegisterForm() {
  usePageMeta({ title: "Create account", noindex: true });
  const navigate = useNavigate();
  const { register } = useAuth();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "", acceptTerms: false },
  });

  const password = form.watch("password");

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const { emailSent } = await register({
        name: values.name,
        email: values.email,
        password: values.password,
        ...(values.phone && { phone: values.phone }),
      });
      if (emailSent) toast.success("Account created!", { description: "Check your inbox for a 6-digit code." });
      else toast.warning("Account created", { description: "We couldn't send the email — request a new code below." });
      sessionStorage.setItem("tourpro-verify-email", values.email);
      navigate("/verify-email", { state: { email: values.email, autoSend: false } });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Registration failed";
      if (/already exists/i.test(message)) form.setError("email", { message: "An account with this email already exists." });
      else toast.error(message);
    }
  };

  const submitting = form.formState.isSubmitting;

  return (
    <AuthLayout
      title="Create your account"
      description="Join TourPro and start planning your perfect trip."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <GoogleButton label="Sign up with Google" />
      <OrDivider label="or sign up with email" />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input autoComplete="name" placeholder="Your name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" placeholder="you@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Phone <span className="font-normal text-muted-foreground">(optional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <PasswordInput autoComplete="new-password" placeholder="Create a password" {...field} />
                </FormControl>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1 text-xs">
                  {PASSWORD_RULES.map((rule) => {
                    const ok = rule.test(password ?? "");
                    return (
                      <li key={rule.label} className={cn("flex items-center gap-1.5", ok ? "text-success" : "text-muted-foreground")}>
                        {ok ? <Check className="size-3.5" /> : <X className="size-3.5 opacity-50" />}
                        {rule.label}
                      </li>
                    );
                  })}
                </ul>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm password</FormLabel>
                <FormControl>
                  <PasswordInput autoComplete="new-password" placeholder="Repeat your password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="acceptTerms"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-start gap-3">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} className="mt-0.5" />
                  </FormControl>
                  <FormLabel className="leading-snug font-normal">
                    I agree to the{" "}
                    <Link to="/terms" target="_blank" className="text-primary hover:underline">
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" target="_blank" className="text-primary hover:underline">
                      Privacy Policy
                    </Link>
                  </FormLabel>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" size="lg" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" /> : <UserPlus />}
            {submitting ? "Creating account…" : "Create account"}
          </Button>
        </form>
      </Form>
    </AuthLayout>
  );
}
