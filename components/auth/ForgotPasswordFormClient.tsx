"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Info, Mail } from "lucide-react";
import { forgotPasswordSchema } from "@/lib/validators";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export function ForgotPasswordFormClient() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [phase1Notice, setPhase1Notice] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPhase1Notice(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }

    setError(undefined);
    setPhase1Notice(
      "Email format validated. Password reset tokens and transactional email delivery will be connected in Phase 2."
    );
  };

  return (
    <Card padding="lg" className="space-y-5">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="forgot-email"
          name="email"
          type="email"
          label="Registered Email Address"
          required
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          hint="Enter the email used for your CivicCare account."
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(undefined);
          }}
          error={error}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
        >
          Request Reset Link (UI Preview)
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
        Remembered your credentials?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--color-primary)] hover:underline"
        >
          Return to Login
        </Link>
      </div>
    </Card>
  );
}
