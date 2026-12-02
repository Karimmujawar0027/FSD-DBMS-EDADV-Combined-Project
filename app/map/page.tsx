import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/common/PageHeader";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { LoadingState } from "@/components/common/LoadingState";
import { LiveMapClient } from "@/components/maps/LiveMapClient";

export const metadata: Metadata = {
  title: "Live Civic Map — Solapur",
  description:
    "Explore civic issues across Solapur on an interactive monochromatic OpenStreetMap view with ward, category, status, and priority filters.",
};

export default function LiveMapPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1 bg-[var(--color-bg-main)] pb-16">
        <PageHeader
          eyebrow="GIS & Location Explorer"
          title="Explore Civic Issues Across Solapur"
          description="Inspect reported infrastructure, sanitation, water, and electrical issues across Solapur Municipal Corporation wards using interactive OpenStreetMap layers."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Live Civic Map" },
          ]}
        />

        <div className="civic-container mt-8 space-y-6">
          <DemoNoticeBanner
            title="Live Civic Map — Solapur (Demonstration Coordinates)"
            message="Markers displayed on this map reflect Phase 1 demonstration complaints placed at approximate Solapur neighborhood locations for interactive spatial exploration."
          />

          <Suspense fallback={<LoadingState label="Loading live Solapur map..." />}>
            <LiveMapClient />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
