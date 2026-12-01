import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/navigation/Navbar";
import { CategoriesSection } from "@/components/landing/CategoriesSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { RecentComplaintsSection } from "@/components/landing/RecentComplaintsSection";
import { StatsSection } from "@/components/landing/StatsSection";

export const metadata: Metadata = {
  title: "CivicCare — Smart Public Complaint Management & Analytics for Solapur",
  description:
    "Report civic issues, track municipal action, and help create a cleaner, safer Solapur through transparent civic participation.",
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <StatsSection />
        <HowItWorksSection />
        <CategoriesSection />
        <RecentComplaintsSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
