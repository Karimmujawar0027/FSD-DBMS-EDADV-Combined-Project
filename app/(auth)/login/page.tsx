import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { LoginFormClient } from "@/components/auth/LoginFormClient";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Citizen & Administration Login",
  description:
    "Sign in to the CivicCare Citizen Portal or Municipal Administration Console powered by Supabase Auth.",
};

export default function LoginPage() {
  return (
    <AuthSplitShell
      title="Sign in to CivicCare"
      subtitle="Choose Citizen Login or Administration Console access below."
    >
      <Suspense fallback={<LoadingState rows={2} label="Loading sign-in form..." />}>
        <LoginFormClient />
      </Suspense>
    </AuthSplitShell>
  );
}
