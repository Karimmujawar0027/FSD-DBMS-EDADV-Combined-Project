"use client";

import { AlertTriangle, CheckCircle2, Clock, Layers } from "lucide-react";
import type { ComplaintRecord } from "@/types";
import { StatCard } from "@/components/common/StatCard";

export interface MapSummaryProps {
  filteredComplaints: ComplaintRecord[];
  totalDatasetCount: number;
}

export function MapSummary({
  filteredComplaints,
  totalDatasetCount,
}: MapSummaryProps) {
  const totalDisplayed = filteredComplaints.length;
  const activeCount = filteredComplaints.filter(
    (item) => item.status !== "resolved"
  ).length;
  const resolvedCount = filteredComplaints.filter(
    (item) => item.status === "resolved"
  ).length;
  const highPriorityCount = filteredComplaints.filter(
    (item) => item.severity === "high" || item.severity === "critical"
  ).length;

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Displayed Complaints"
          value={String(totalDisplayed)}
          helperText={`Of ${totalDatasetCount} demonstration Solapur records`}
          icon={<Layers className="h-4 w-4" aria-hidden="true" />}
          accent="primary"
        />
        <StatCard
          label="Active Issues"
          value={String(activeCount)}
          helperText="Submitted, under review, or in progress"
          icon={<Clock className="h-4 w-4" aria-hidden="true" />}
          accent="warning"
        />
        <StatCard
          label="Resolved Issues"
          value={String(resolvedCount)}
          helperText="Closed & verified in filtered view"
          icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
          accent="success"
        />
        <StatCard
          label="High / Critical Priority"
          value={String(highPriorityCount)}
          helperText="Urgent field inspection items"
          icon={<AlertTriangle className="h-4 w-4" aria-hidden="true" />}
          accent="primary"
        />
      </div>
      <p className="text-[11px] text-[var(--color-text-muted)]">
        Demonstration dataset notice: Map summary metrics and pin coordinates represent Phase 1 Solapur neighborhood preview records.
      </p>
    </div>
  );
}
