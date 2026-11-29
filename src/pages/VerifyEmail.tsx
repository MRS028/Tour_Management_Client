import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { CheckCircle2, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { AuthLayout } from "@/components/auth/auth-layout";
import { api } from "@/lib/api";
import { usePageMeta } from "@/hooks/usePageMeta";

const RESEND_SECONDS = 60;

/** Kept out of the URL (no emails in history/logs); sessionStorage survives a refresh. */
export const VERIFY_EMAIL_KEY = "tourpro-verify-email";

export default function VerifyEmail() {
  usePageMeta({ title: "Verify your email", noindex: true });
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { email?: string; autoSend?: boolean } | null;
  const email = state?.email ?? sessionStorage.getItem(VERIFY_EMAIL_KEY) ?? "";
  const autoSend = state?.autoSend ?? false;

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [sending, setSending] = useState(false);
  // came from register → a code was just sent, so start the cooldown
  const [cooldown, setCooldown] = useState(autoSend ? 0 : RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  const sendCode = useCallback(async () => {
    setSending(true);
    setError("");
    try {
      await api("/otp/send", { method: "POST", body: { email } });
      toast.success("New code sent", { description: `Check ${email}. Already verified? You'll get an email saying so — just sign in.` });
      setCooldown(RESEND_SECONDS);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not send the code";
      // "Please wait 42s…" → sync the countdown with the server
      const wait = message.match(/wait (\d+)s/);
      if (wait) setCooldown(Number(wait[1]));
      else toast.error(message);
    } finally {
      setSending(false);
    }
  }, [email]);

  // coming from login with an unverified account → send a fresh code once
  const sentOnce = useRef(false);
  useEffect(() => {
    if (autoSend && email && !sentOnce.current) {
      sentOnce.current = true;
      sendCode();
    }
  }, [autoSend, email, sendCode]);

  const verify = async (value: string) => {
    if (value.length !== 6) {
      setError("Enter all 6 digits.");
      return;
    }
    setVerifying(true);
    setError("");
    try {
      await api("/otp/verify", { method: "POST", body: { email, otp: value } });
      setVerified(true);
      sessionStorage.removeItem(VERIFY_EMAIL_KEY);
      toast.success("Email verified!", { description: "You can now sign in." });
      window.setTimeout(() => navigate("/login", { replace: true, state: { email } }), 1500);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verification failed");
      setCode("");
    } finally {
      setVerifying(false);
    }
  };

  if (!email) {
    return (
      <AuthLayout title="Verify your email" description="We couldn't tell which email to verify.">
        <Button asChild className="w-full">
          <Link to="/register">Back to sign up</Link>
        </Button>
      </AuthLayout>
    );
  }

  if (verified) {
    return (
      <AuthLayout title="You're all set!" description="Your email has been verified. Taking you to sign in…">
        <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="size-7" />
          </span>
          <Button asChild className="w-full">
            <Link to="/login" state={{ email }}>
              Continue to sign in
            </Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Check your email"
      description={
        <>
          We sent a 6-digit code to <span className="font-medium break-all text-foreground">{email}</span>. It expires in 10 minutes.
        </>
      }
      footer={
        <>
          Wrong email?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Sign up again
          </Link>
        </>
      }
    >
      <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <MailCheck className="size-6" />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          verify(code);
        }}
        className="space-y-5"
      >
        <div className="space-y-2">
          <InputOTP
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS}
            value={code}
            onChange={(v) => {
              setCode(v);
              setError("");
            }}
            onComplete={verify}
            disabled={verifying}
            autoFocus
            aria-label="Verification code"
            aria-invalid={!!error}
            containerClassName="justify-between"
          >
            <InputOTPGroup>
              {[0, 1, 2].map((i) => (
                <InputOTPSlot key={i} index={i} className="size-9 text-base min-[360px]:size-10 sm:size-12 sm:text-lg" aria-invalid={!!error} />
              ))}
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              {[3, 4, 5].map((i) => (
                <InputOTPSlot key={i} index={i} className="size-9 text-base min-[360px]:size-10 sm:size-12 sm:text-lg" aria-invalid={!!error} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <p className="min-h-5 text-sm text-destructive" role="alert">
            {error}
          </p>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={verifying || code.length !== 6}>
          {verifying && <Loader2 className="animate-spin" />}
          {verifying ? "Verifying…" : "Verify email"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Didn't get it? Check spam, or{" "}
        {cooldown > 0 ? (
          <span className="tabular">resend in {cooldown}s</span>
        ) : (
          <button type="button" onClick={sendCode} disabled={sending} className="font-medium text-primary hover:underline disabled:opacity-60">
            {sending ? "sending…" : "send a new code"}
          </button>
        )}
      </p>
    </AuthLayout>
  );
}
