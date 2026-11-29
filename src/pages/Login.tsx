import { useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { AuthLayout } from "@/components/auth/auth-layout";
import { PasswordInput } from "@/components/auth/password-input";
import { GoogleButton } from "@/components/auth/google-button";
import { OrDivider } from "@/components/auth/or-divider";
import { useAuth } from "@/hooks/useAuth";
import { isAdminRole } from "@/context/auth.context";
import { ApiError } from "@/lib/api";
import { usePageMeta } from "@/hooks/usePageMeta";

const loginFormSchema = z.object({
  email: z.email({ message: "Please enter a valid email address." }),
  password: z.string().min(1, { message: "Please enter your password." }),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export function LoginForm() {
  usePageMeta({ title: "Sign in", noindex: true });
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const state = location.state as { email?: string; from?: string } | null;

  // the API sends people back here with ?error=google when Google sign-in didn't complete
  useEffect(() => {
    if (new URLSearchParams(location.search).get("error") === "google") {
      toast.error("Google sign-in didn't complete", { description: "Please try again, or sign in with your email and password." });
      navigate("/login", { replace: true, state: location.state });
    }
  }, [location.search, location.state, navigate]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: state?.email ?? "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    try {
      const user = await login(values.email, values.password);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      navigate(state?.from ?? (isAdminRole(user.role) ? "/admin" : "/"), { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.code === "EMAIL_NOT_VERIFIED") {
        toast.info("Please verify your email first", { description: "We'll send you a new code." });
        sessionStorage.setItem("tourpro-verify-email", values.email);
        navigate("/verify-email", { state: { email: values.email, autoSend: true } });
        return;
      }
      const message = error instanceof Error ? error.message : "Login failed";
      // show credential problems under the right field
      if (/no account/i.test(message)) form.setError("email", { message });
      else if (/password/i.test(message)) form.setError("password", { message });
      else toast.error(message);
    }
  }

  const submitting = form.formState.isSubmitting;

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to manage your bookings and plan your next trip."
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <GoogleButton />
      <OrDivider label="or sign in with email" />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Password</FormLabel>
                  <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <PasswordInput autoComplete="current-password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" size="lg" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" /> : <ArrowRight />}
            {submitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </Form>
    </AuthLayout>
  );
}
