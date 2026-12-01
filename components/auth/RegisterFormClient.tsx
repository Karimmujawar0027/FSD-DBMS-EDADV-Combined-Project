"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff, Info, UserPlus } from "lucide-react";
import { SOLAPUR_WARDS } from "@/lib/constants";
import { registerSchema, type RegisterFormValues } from "@/lib/validators";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

type RegisterErrors = Partial<Record<keyof RegisterFormValues, string>>;

export function RegisterFormClient() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [wardId, setWardId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [phase1Notice, setPhase1Notice] = useState<string | null>(null);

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPhase1Notice(null);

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
    setPhase1Notice(
      "Citizen registration fields passed Zod validation. Account creation, password hashing, and database storage will be implemented in Phase 2."
    );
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
          leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
        >
          Create Citizen Account (UI Preview)
        </Button>
      </form>

      {phase1Notice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] p-3.5 text-xs leading-relaxed text-[var(--color-navy)]"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <span>{phase1Notice}</span>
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
