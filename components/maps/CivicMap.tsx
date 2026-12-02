"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import type { CivicMapProps } from "@/components/maps/CivicMapCanvas";
import { cn } from "@/lib/utils";

const CivicMapCanvas = dynamic(
  () => import("@/components/maps/CivicMapCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-6 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-navy)]">
          <MapPin className="h-4 w-4 animate-pulse" aria-hidden="true" />
        </span>
        <p className="text-xs font-medium text-[var(--color-navy)]">
          Loading Solapur OpenStreetMap view...
        </p>
        <p className="text-[11px] text-[var(--color-text-muted)]">
          Initializing interactive vector layers and pins
        </p>
      </div>
    ),
  }
);

export function CivicMap({ className, heightClassName, ...props }: CivicMapProps) {
  return (
    <div className={cn("w-full", className)}>
      <CivicMapCanvas heightClassName={heightClassName} {...props} />
    </div>
  );
}
