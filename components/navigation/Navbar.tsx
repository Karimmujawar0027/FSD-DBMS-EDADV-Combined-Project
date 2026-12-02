"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, LogIn, Menu, X } from "lucide-react";
import { PRIMARY_NAV_ITEMS } from "@/lib/constants";
import { CivicCareLogo } from "@/components/common/CivicCareLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const HOMEPAGE_SECTION_LINKS = [
  { label: "Overview", href: "#hero" },
  { label: "Activity", href: "#stats" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Categories", href: "#categories" },
  { label: "Recent Reports", href: "#recent-complaints" },
  { label: "Get Started", href: "#get-started" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);

  const isHomePage = pathname === "/" || pathname === "";

  const scrollToSection = (hashHref: string) => {
    const targetId = hashHref.replace(/^#/, "");
    const target = document.getElementById(targetId);
    if (!target) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });

    if (window.location.hash !== `#${targetId}`) {
      window.history.replaceState(null, "", `#${targetId}`);
    }
  };

  const handleSectionAnchorClick = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!href.startsWith("#")) return;
    event.preventDefault();

    if (drawerOpen) {
      setDrawerOpen(false);
      window.requestAnimationFrame(() => scrollToSection(href));
      return;
    }

    scrollToSection(href);
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    if (drawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    const handleClose = () => setDrawerOpen(false);
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) {
        dialog.close();
      }
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("click", handleBackdropClick);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleBackdropClick);
    };
  }, []);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-all duration-200",
        scrolled
          ? "border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-md shadow-[var(--shadow-xs)]"
          : "border-[var(--color-border)] bg-[var(--color-surface)]"
      )}
    >
      <div className="civic-container flex h-16 sm:h-[72px] items-center justify-between gap-4">
        {/* Brand */}
        <Link
          href="/"
          aria-label="CivicCare Home"
          onClick={(event) => {
            if (isHomePage) {
              event.preventDefault();
              scrollToSection("#hero");
            }
          }}
          className="flex items-center shrink-0 group focus-visible:rounded-[var(--radius-md)]"
        >
          <CivicCareLogo variant="full" size={34} />
        </Link>

        {/* Center desktop navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  if (isHomePage && item.href === "/") {
                    event.preventDefault();
                    scrollToSection("#hero");
                  }
                }}
                className={cn(
                  "relative rounded-[var(--radius-md)] px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] font-semibold"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-main)] hover:text-[var(--color-text-primary)]"
                )}
              >
                <span>{item.label}</span>
                {active ? (
                  <span
                    className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          <Link
            href="/login"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Login</span>
          </Link>
          <Link
            href="/report"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            <span>Report an Issue</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex lg:hidden items-center gap-2">
          <ThemeToggle />
          <Link
            href="/report"
            className={cn(
              buttonVariants({ variant: "primary", size: "sm" }),
              "hidden sm:inline-flex"
            )}
          >
            <span>Report Issue</span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-navy)] hover:bg-[var(--color-bg-secondary)] transition-colors cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Homepage Section Quick-Scroll Navigation (only on /) */}
      {isHomePage ? (
        <div className="border-t border-[var(--color-border)] bg-[var(--color-bg-secondary)]/85">
          <nav
            aria-label="Homepage sections"
            className="civic-container flex items-center gap-1.5 overflow-x-auto py-1.5 no-scrollbar"
          >
            <span className="hidden sm:inline-block shrink-0 pr-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              Sections
            </span>
            {HOMEPAGE_SECTION_LINKS.map((section) => (
              <a
                key={section.href}
                href={section.href}
                onClick={(event) => handleSectionAnchorClick(event, section.href)}
                className="shrink-0 rounded-full border border-transparent px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
              >
                {section.label}
              </a>
            ))}
          </nav>
        </div>
      ) : null}

      {/* Mobile Navigation Drawer (<dialog>) */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Mobile Navigation"
        className="ml-auto mr-0 my-0 h-[100dvh] max-h-none w-[min(86vw,22rem)] max-w-none border-l border-[var(--color-border)] bg-[var(--color-surface)] p-0 text-[var(--color-text-primary)] shadow-[var(--shadow-lg)]"
      >
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <CivicCareLogo variant="compact" size={28} showSubtitle />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                autoFocus
                className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile Primary" className="p-4 space-y-1">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(event) => {
                      if (isHomePage && item.href === "/") {
                        event.preventDefault();
                        setDrawerOpen(false);
                        window.requestAnimationFrame(() => scrollToSection("#hero"));
                        return;
                      }
                      setDrawerOpen(false);
                    }}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-[44px] items-center justify-between rounded-[var(--radius-md)] px-3.5 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "border-l-4 border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)] font-semibold"
                        : "text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]"
                    )}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {isHomePage ? (
                <div className="my-3 border-t border-[var(--color-border)] pt-3 space-y-1">
                  <p className="px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Jump to Section
                  </p>
                  {HOMEPAGE_SECTION_LINKS.map((section) => (
                    <a
                      key={section.href}
                      href={section.href}
                      onClick={(event) => handleSectionAnchorClick(event, section.href)}
                      className="flex min-h-[40px] items-center rounded-[var(--radius-md)] px-3.5 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]"
                    >
                      {section.label}
                    </a>
                  ))}
                </div>
              ) : null}

              <div className="my-3 border-t border-[var(--color-border)] pt-3 space-y-1">
                <Link
                  href="/help"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)]"
                >
                  Help & FAQ
                </Link>
                <Link
                  href="/team"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)]"
                >
                  Team RedField
                </Link>
              </div>
            </nav>
          </div>

          <div className="border-t border-[var(--color-border)] bg-[var(--color-bg-main)] p-4 space-y-2.5">
            <Link
              href="/report"
              onClick={() => setDrawerOpen(false)}
              className={buttonVariants({ variant: "primary", size: "md", fullWidth: true })}
            >
              <span>Report an Issue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              onClick={() => setDrawerOpen(false)}
              className={buttonVariants({ variant: "outline", size: "md", fullWidth: true })}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Citizen / Admin Login</span>
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}
