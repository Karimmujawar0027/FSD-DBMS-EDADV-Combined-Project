import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { LoginFormClient } from "@/components/auth/LoginFormClient";

export const metadata: Metadata = {
  title: "Login",
  description:
    "Sign in interface for CivicCare Citizen Portal and Municipal Administrator Console (Phase 1 UI foundation).",
};

export default function LoginPage() {
  return (
    <AuthSplitShell
      title="Sign in to CivicCare"
      subtitle="Select Citizen or Administrator portal access below."
    >
      <LoginFormClient />
    </AuthSplitShell>
  );
}
