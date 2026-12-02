import type { Metadata } from "next";
import { CIVIC_ISSUES_GALLERY } from "@/lib/data/civic-issues";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CivicGalleryClient } from "@/components/gallery/CivicGalleryClient";

export const metadata: Metadata = {
  title: "Civic Issue Gallery",
  description:
    "Explore common civic problems reported by citizens across Indian cities and help build cleaner, safer, and better-connected neighborhoods.",
};

const GALLERY_HIGHLIGHTS = [
  {
    value: String(CIVIC_ISSUES_GALLERY.length),
    label: "Civic Issue Examples",
    note: "Curated gallery showcase",
  },
  {
    value: "10+",
    label: "Issue Categories",
    note: "Roads, water, sanitation & safety",
  },
  {
    value: "One Goal",
    label: "Better Cities",
    note: "Community-driven awareness",
  },
];

export default function CivicGalleryPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" className="flex-1 bg-[#F5F5F5] dark:bg-[#0B1410]">
        {/* Hero Section */}
        <section className="border-b border-[#E5E5E5] dark:border-[#26382C] bg-[#FFFFFF] dark:bg-[#111C16]">
          <div className="civic-container py-12 sm:py-16">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#DCFCE7] dark:border-[#26382C] bg-[#F0FDF4] dark:bg-[#16231B] px-3.5 py-1 text-[11px] font-semibold tracking-[0.08em] text-[#15803D] dark:text-[#4ADE80] uppercase">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#15803D] dark:bg-[#4ADE80]"
                    aria-hidden="true"
                  />
                  CIVICCARE &bull; COMMUNITY REPORTS
                </span>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A7B5AA]">
                    Civic Issue Gallery
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717] dark:text-[#F1F5F2]">
                    Every Civic Issue Deserves Attention.
                  </h1>
                </div>

                <p className="max-w-2xl text-base leading-relaxed text-[#525252] dark:text-[#A7B5AA]">
                  Explore common civic problems reported by citizens and help build a cleaner, safer, and better-connected city. Browse real-world examples of issues that affect our streets, neighborhoods, and public spaces.
                </p>
              </div>

              {/* Gallery Summary Highlights (Non-official showcase info) */}
              <div className="lg:col-span-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-3">
                  {GALLERY_HIGHLIGHTS.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-[#E5E5E5] dark:border-[#26382C] bg-[#FAFAFA] dark:bg-[#16231B] p-4 transition-colors hover:border-[#DCFCE7] dark:hover:border-[#228B22] hover:bg-[#F0FDF4]/60 dark:hover:bg-[#1B2C21]"
                    >
                      <p className="text-xl sm:text-2xl font-bold tracking-tight text-[#15803D] dark:text-[#4ADE80]">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#171717] dark:text-[#F1F5F2]">
                        {stat.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#737373] dark:text-[#A7B5AA]">
                        {stat.note}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] text-[#737373] dark:text-[#A7B5AA]">
                  Gallery reference examples illustrating citizen-reported municipal issues (not official municipal statistics).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Gallery Filters + Responsive 3-col Grid */}
        <section className="civic-container py-10 sm:py-12">
          <CivicGalleryClient />
        </section>
      </main>

      <Footer />
    </div>
  );
}
