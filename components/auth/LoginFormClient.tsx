"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Building2, Eye, EyeOff, Info, LogIn, User } from "lucide-react";
import { loginSchema, type LoginFormValues } from "@/lib/validators";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

type LoginErrors = Partial<Record<keyof LoginFormValues, string>>;

export function LoginFormClient() {
  const [portal, setPortal] = useState<"citizen" | "admin">("citizen");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [phase1Notice, setPhase1Notice] = useState<string | null>(null);

  const clearError = (field: keyof LoginFormValues) => {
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
    setPhase1Notice(
      `Form structure validated for ${
        portal === "citizen" ? "Citizen Portal" : "Administrator Console"
      }. Real Auth.js authentication and session cookies will be connected in Phase 2.`
    );
  };

  return (
    <Card padding="lg" className="space-y-5">
      {/* Citizen vs Administrator Switch */}
      <div
        role="group"
        aria-label="Select account portal type"
        className="grid grid-cols-2 gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-1"
      >
        <button
          type="button"
          onClick={() => {
            setPortal("citizen");
            setPhase1Notice(null);
          }}
          aria-pressed={portal === "citizen"}
          className={cn(
            "flex min-h-[40px] items-center justify-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
            portal === "citizen"
              ? "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]"
              : "text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
          )}
        >
          <User className="h-4 w-4" aria-hidden="true" />
          <span>Citizen</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setPortal("admin");
            setPhase1Notice(null);
          }}
          aria-pressed={portal === "admin"}
          className={cn(
            "flex min-h-[40px] items-center justify-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
            portal === "admin"
              ? "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]"
              : "text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
          )}
        >
          <Building2 className="h-4 w-4" aria-hidden="true" />
          <span>Administrator</span>
        </button>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]/60 p-3 text-xs text-[var(--color-navy)]">
        {portal === "citizen" ? (
          <span>
            <strong className="font-semibold">Citizen Sign-In UI:</strong>{" "}
            Track personal complaints and manage ward notifications (Phase 2).
          </span>
        ) : (
          <span>
            <strong className="font-semibold">Administrator Sign-In UI:</strong>{" "}
            Municipal officer triage and SLA management console (Phase 2).
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="login-email"
          name="email"
          type="email"
          label={portal === "admin" ? "Official Email Address" : "Email Address"}
          required
          autoComplete="username"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={
            portal === "admin" ? "officer@solapur-demo.example" : "you@example.com"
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
          placeholder="Enter at least 8 characters"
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
            Phase 1 UI placeholder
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
          leftIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
        >
          {portal === "citizen"
            ? "Sign In to Citizen Portal"
            : "Sign In as Administrator"}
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
