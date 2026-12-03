"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { Button, type ButtonVariant } from "@/components/ui/Button";

export function SignOutButton({
  variant = "outline",
  size = "sm",
  className,
}: {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Signed out of CivicCare");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Unable to sign out right now.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={signingOut}
      onClick={handleSignOut}
      className={className}
      leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
    >
      {signingOut ? "Signing out..." : "Sign Out"}
    </Button>
  );
}
