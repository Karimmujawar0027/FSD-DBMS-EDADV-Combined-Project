"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { SOLAPUR_WARDS } from "@/lib/constants";
import { registerSchema, type RegisterFormValues } from "@/lib/validators";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

type RegisterErrors = Partial<Record<keyof RegisterFormValues, string>>;

const WARD_ID_BY_SLUG: Record<string, number> = {
  "ward-1": 1,
  "ward-4": 2,
  "ward-7": 3,
  "ward-9": 4,
  "ward-12": 5,
  "ward-15": 6,
  "ward-18": 7,
  "ward-21": 8,
  "ward-24": 9,
  "ward-26": 10,
};

export function RegisterFormClient() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [wardId, setWardId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const wardOptions = SOLAPUR_WARDS.map((w) => ({
    value: w.id,
    label: w.name,
  }));

  const clearError = (field: keyof RegisterFormValues) => {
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
    setSuccessNotice(null);

    const parsed = registerSchema.safeParse({
      fullName,
      email,
      wardId,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const nextErrors: RegisterErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof RegisterFormValues | undefined;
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
      const dbWardId = WARD_ID_BY_SLUG[parsed.data.wardId] ?? null;

      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: parsed.data.fullName,
            ward_id: dbWardId ? String(dbWardId) : undefined,
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        setAuthError(error.message);
        toast.error(error.message);
        return;
      }

      if (data.session) {
        toast.success("Citizen account created!");
        router.push("/citizen/complaints");
        router.refresh();
        return;
      }

      setSuccessNotice(
        "Registration submitted! Check your email inbox for a Supabase verification link before signing in."
      );
      toast.success("Verification email sent");
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Unable to register account right now.";
      setAuthError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card padding="lg" className="space-y-5">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="register-fullName"
          name="fullName"
          type="text"
          label="Full Name"
          required
          autoComplete="name"
          placeholder="e.g., Aarav Kulkarni"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            clearError("fullName");
          }}
          error={errors.fullName}
        />

        <Input
          id="register-email"
          name="email"
          type="email"
          label="Email Address"
          required
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearError("email");
          }}
          error={errors.email}
        />

        <Select
          id="register-wardId"
          name="wardId"
          label="Primary Solapur Ward"
          required
          placeholder="Choose your ward..."
          options={wardOptions}
          value={wardId}
          onChange={(e) => {
            setWardId(e.target.value);
            clearError("wardId");
          }}
          error={errors.wardId}
        />

        <Input
          id="register-password"
          name="password"
          type={showPassword ? "text" : "password"}
          label="Password"
          required
          autoComplete="new-password"
          hint="Minimum 8 characters."
          placeholder="Create a password"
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

        <Input
          id="register-confirmPassword"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          label="Confirm Password"
          required
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            clearError("confirmPassword");
          }}
          error={errors.confirmPassword}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={submitting}
          leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
        >
          {submitting ? "Creating Account..." : "Create Citizen Account"}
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

      {successNotice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-3.5 text-xs leading-relaxed text-[var(--color-success)]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{successNotice}</span>
        </div>
      ) : null}

      <div className="border-t border-[var(--color-border)] pt-4 text-center text-sm text-[var(--color-text-secondary)]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--color-primary)] hover:underline"
        >
          Sign In
        </Link>
      </div>
    </Card>
  );
}
