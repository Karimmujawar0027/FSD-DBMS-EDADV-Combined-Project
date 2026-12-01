import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { ForgotPasswordFormClient } from "@/components/auth/ForgotPasswordFormClient";

export const metadata: Metadata = {
  title: "Forgot Password",
  description:
    "Password recovery UI foundation for CivicCare accounts.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthSplitShell
      title="Reset Your Password"
      subtitle="Enter your registered email address to preview the password recovery workflow."
    >
      <ForgotPasswordFormClient />
    </AuthSplitShell>
  );
}
