import Link from "next/link";
import { ArrowLeft, Compass, FileSearch } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/navigation/Navbar";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:py-24">
        <div className="max-w-md text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <FileSearch className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Error 404 — Route Not Found
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-navy)]">
              This CivicCare page could not be found
            </h1>
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
              The route you requested does not exist or may have moved during the
              Next.js App Router migration.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return Home</span>
            </Link>
            <Link
              href="/explore"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Explore Issues</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
