import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { RegisterFormClient } from "@/components/auth/RegisterFormClient";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Create a CivicCare citizen account UI foundation for Solapur ward complaint tracking.",
};

export default function RegisterPage() {
  return (
    <AuthSplitShell
      title="Create a Citizen Account"
      subtitle="Join CivicCare to manage your Solapur neighborhood reports and updates."
    >
      <RegisterFormClient />
    </AuthSplitShell>
  );
}
