import { cn } from "@/lib/utils";
import { PLATFORM_META } from "@/lib/constants";

export interface CivicCareLogoProps {
  /**
   * "full": Symbol + "CivicCare" + subtitle
   * "compact": Symbol + "CivicCare"
   * "icon": Symbol only
   */
  variant?: "full" | "compact" | "icon";
  /**
   * "auto": Adapts cleanly to light and .dark CSS themes
   * "light": Forces dark text and forest green emblem for light backgrounds
   * "dark": Forces high-contrast soft-green/white emblem and white text for dark panels
   */
  surface?: "auto" | "light" | "dark";
  /** Symbol size in pixels */
  size?: number;
  /** Optional subtitle override */
  subtitle?: string;
  /** Controls subtitle visibility when variant is "full" or "compact" */
  showSubtitle?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

export function CivicCareSymbol({
  size = 34,
  surface = "auto",
  className,
}: {
  size?: number;
  surface?: "auto" | "light" | "dark";
  className?: string;
}) {
  const primaryFillClass =
    surface === "dark"
      ? "fill-[#DCFCE7]"
      : surface === "light"
        ? "fill-[#228B22]"
        : "fill-[#228B22] dark:fill-[#DCFCE7]";

  const secondaryFillClass =
    surface === "dark"
      ? "fill-[#228B22]"
      : surface === "light"
        ? "fill-[#14532D]"
        : "fill-[#14532D] dark:fill-[#228B22]";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {/* Left nature silhouette: secondary forest tree */}
      <path
        d="M6.8 12.2L10.1 22.2H3.5L6.8 12.2Z"
        className={secondaryFillClass}
      />

      {/* Right city silhouette: secondary modern mid-rise building */}
      <path
        d="M22.3 10.8H27.8C28.13 10.8 28.4 11.07 28.4 11.4V22.9H22.3V10.8Z"
        className={secondaryFillClass}
      />

      {/* Left nature silhouette: primary geometric tree merging toward center */}
      <path
        d="M11.6 6.2L15.7 21.8H7.5L11.6 6.2Z"
        className={primaryFillClass}
      />

      {/* Right city silhouette: primary tall sleek civic tower */}
      <path
        d="M15.6 7.3L20.8 4.8C21.13 4.65 21.5 4.89 21.5 5.25V21.9H15.6V7.3Z"
        className={primaryFillClass}
      />

      {/* Unified curved civic horizon joining forest and city */}
      <path
        d="M3.2 24.4C10.8 21.9 21.2 21.9 28.8 24.4V26.8C21.2 24.4 10.8 24.4 3.2 26.8V24.4Z"
        className={primaryFillClass}
      />
    </svg>
  );
}

export function CivicCareLogo({
  variant = "compact",
  surface = "auto",
  size,
  subtitle = PLATFORM_META.subtitle,
  showSubtitle,
  className,
  wordmarkClassName,
}: CivicCareLogoProps) {
  const defaultSize =
    variant === "full" ? 36 : variant === "compact" ? 32 : 28;
  const resolvedSize = size ?? defaultSize;
  const shouldShowSubtitle = showSubtitle ?? variant === "full";

  if (variant === "icon") {
    return (
      <span className={cn("inline-flex items-center justify-center", className)}>
        <CivicCareSymbol size={resolvedSize} surface={surface} />
      </span>
    );
  }

  const civicTextClass =
    surface === "dark"
      ? "text-[#FFFFFF]"
      : surface === "light"
        ? "text-[#171717]"
        : "text-[#171717] dark:text-[#FFFFFF]";

  const careTextClass =
    surface === "dark"
      ? "text-[#DCFCE7]"
      : surface === "light"
        ? "text-[#166534] group-hover:text-[#228B22]"
        : "text-[#166534] dark:text-[#DCFCE7] group-hover:text-[#228B22]";

  const subtitleClass =
    surface === "dark"
      ? "text-[#A3A3A3]"
      : surface === "light"
        ? "text-[#737373]"
        : "text-[#737373] dark:text-[#A3A3A3]";

  return (
    <span className={cn("inline-flex items-center gap-2.5 shrink-0", className)}>
      <CivicCareSymbol size={resolvedSize} surface={surface} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-sans text-[16px] sm:text-[17px] font-semibold tracking-[-0.02em] transition-colors",
            civicTextClass,
            wordmarkClassName
          )}
        >
          <span>Civic</span>
          <span className={cn("transition-colors", careTextClass)}>Care</span>
        </span>
        {shouldShowSubtitle ? (
          <span
            className={cn(
              "mt-1 text-[11px] font-medium tracking-normal",
              subtitleClass
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
