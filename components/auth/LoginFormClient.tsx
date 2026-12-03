"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Building2,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { loginSchema, type LoginFormValues } from "@/lib/validators";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

type LoginErrors = Partial<Record<keyof LoginFormValues, string>>;

function getSafeRedirectPath(nextPath: string | null, fallback: string): string {
  if (!nextPath) return fallback;
  if (!nextPath.startsWith("/") || nextPath.startsWith("//")) return fallback;
  return nextPath;
}

export function LoginFormClient() {
  const searchParams = useSearchParams();
  const initialPortal =
    searchParams.get("portal") === "admin" ? "admin" : "citizen";
  const nextPath = searchParams.get("next");

  return (
    <LoginFormInner
      key={initialPortal}
      initialPortal={initialPortal}
      nextPath={nextPath}
    />
  );
}

function LoginFormInner({
  initialPortal,
  nextPath,
}: {
  initialPortal: "citizen" | "admin";
  nextPath: string | null;
}) {
  const router = useRouter();
  const [portal, setPortal] = useState<"citizen" | "admin">(initialPortal);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);

  const clearError = (field: keyof LoginFormValues) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);

    const parsed = loginSchema.safeParse({ portal, email, password });
    if (!parsed.success) {
      const nextErrors: LoginErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof LoginFormValues | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error || !data.user) {
        const message =
          error?.message ?? "Invalid email or password. Please try again.";
        setAuthError(message);
        toast.error(message);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        setAuthError(
          `Signed in, but failed to verify account role: ${profileError.message}`
        );
        return;
      }

      const role = profile?.role === "admin" ? "admin" : "citizen";

      if (portal === "admin" && role !== "admin") {
        await supabase.auth.signOut();
        const deniedMsg =
          "This account is registered as a Citizen and does not have Municipal Administrator privileges.";
        setAuthError(deniedMsg);
        toast.error("Administrator access required");
        return;
      }

      const defaultDest =
        portal === "admin" || role === "admin"
          ? "/admin"
          : "/citizen/complaints";
      const destination = getSafeRedirectPath(nextPath, defaultDest);

      toast.success(
        `Welcome back${profile?.full_name ? `, ${profile.full_name}` : ""}!`
      );
      router.push(destination);
      router.refresh();
    } catch (err) {
      const fallbackErr =
        err instanceof Error && err.message
          ? err.message
          : "Unable to connect to authentication service.";
      setAuthError(fallbackErr);
      toast.error(fallbackErr);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card padding="lg" className="space-y-5">
      {/* Citizen vs Administration Switch */}
      <div
        role="group"
        aria-label="Select account portal type"
        className="grid grid-cols-2 gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-1"
      >
        <button
          type="button"
          onClick={() => {
            setPortal("citizen");
            setAuthError(null);
          }}
          aria-pressed={portal === "citizen"}
          className={cn(
            "flex min-h-[42px] items-center justify-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
            portal === "citizen"
              ? "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]"
              : "text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
          )}
        >
          <User className="h-4 w-4" aria-hidden="true" />
          <span>Citizen Login</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setPortal("admin");
            setAuthError(null);
          }}
          aria-pressed={portal === "admin"}
          className={cn(
            "flex min-h-[42px] items-center justify-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
            portal === "admin"
              ? "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]"
              : "text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
          )}
        >
          <Building2 className="h-4 w-4" aria-hidden="true" />
          <span>Administration</span>
        </button>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]/60 p-3 text-xs text-[var(--color-navy)] flex items-start gap-2">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
          aria-hidden="true"
        />
        {portal === "citizen" ? (
          <span>
            <strong className="font-semibold">Citizen Portal:</strong> Sign in
            with your registered email to track personal complaints and manage
            your Solapur ward profile.
          </span>
        ) : (
          <span>
            <strong className="font-semibold">Administration Console:</strong>{" "}
            Restricted to accounts with <code className="font-mono">admin</code>{" "}
            role in <code className="font-mono">public.profiles</code> for
            complaint triage and ward SLA analytics.
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="login-email"
          name="email"
          type="email"
          label={portal === "admin" ? "Official Admin Email" : "Email Address"}
          required
          autoComplete="username"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={
            portal === "admin"
              ? "admin@solapur-municipal.gov.in"
              : "citizen@example.com"
          }
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearError("email");
          }}
          error={errors.email}
        />

        <Input
          id="login-password"
          name="password"
          type={showPassword ? "text" : "password"}
          label="Password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            clearError("password");
          }}
          error={errors.password}
          trailingElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="inline-flex h-8 w-8 items-center justify-center rounded text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-navy)] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
        />

        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--color-text-secondary)]">
            Secured by Supabase Auth
          </span>
          <Link
            href="/forgot-password"
            className="font-semibold text-[var(--color-primary)] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={submitting}
          leftIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
        >
          {submitting
            ? "Signing In..."
            : portal === "citizen"
              ? "Sign In to Citizen Portal"
              : "Sign In to Administration"}
        </Button>
      </form>

      {authError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-3.5 text-xs leading-relaxed text-[var(--color-danger)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{authError}</span>
        </div>
      ) : null}

      <div className="border-t border-[var(--color-border)] pt-4 text-center text-sm text-[var(--color-text-secondary)]">
        New resident to CivicCare?{" "}
        <Link
          href="/register"
          className="font-semibold text-[var(--color-primary)] hover:underline"
        >
          Create a Citizen Account
        </Link>
      </div>
    </Card>
  );
}
