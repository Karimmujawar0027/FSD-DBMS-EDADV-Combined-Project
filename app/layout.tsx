import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn("h-full antialiased", inter.variable, jetbrainsMono.variable)}
    >
      <body className="min-h-full flex flex-col bg-[var(--color-bg-main)] text-[var(--color-text-primary)]">
        {children}
      </body>
    </html>
  );
}
