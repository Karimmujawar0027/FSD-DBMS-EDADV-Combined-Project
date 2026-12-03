import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { getSiteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "CivicCare — Smart Public Complaint Management & Analytics Platform",
    template: "%s | CivicCare",
  },
  description:
    "Report civic issues, track municipal action, and explore transparent ward-level analytics for Solapur.",
  keywords: [
    "CivicCare",
    "Solapur Municipal Corporation",
    "Public Complaint Management",
    "Civic Tech",
    "Urban Analytics",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "CivicCare",
    title: "CivicCare — Smart Public Complaint Management & Analytics Platform",
    description:
      "Report civic issues, track municipal action, and explore transparent ward-level analytics for Solapur.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CivicCare — Civic Intelligence Platform",
    description:
      "Report civic issues, track municipal action, and explore transparent ward-level analytics for Solapur.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={cn("h-full antialiased", inter.variable, jetbrainsMono.variable)}
    >
      <body className="min-h-full flex flex-col bg-[var(--color-bg-main)] text-[var(--color-text-primary)]">
        <ThemeProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: "var(--color-surface)",
                color: "var(--color-text-primary)",
                border: "1px solid var(--color-border)",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
