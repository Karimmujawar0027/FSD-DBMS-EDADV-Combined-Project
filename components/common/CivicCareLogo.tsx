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
   * "light": For white/light backgrounds (#171717 wordmark)
   * "dark": For dark #171717 surfaces (#FAFAFA wordmark + subtle green backing)
   */
  surface?: "light" | "dark";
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
  surface = "light",
  className,
}: {
  size?: number;
  surface?: "light" | "dark";
  className?: string;
}) {
  const svgMark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", surface === "light" ? className : undefined)}
    >
      {/* Simplified geometric civic crest */}
      <path
        d="M16 3C16 3 21.85 5.05 25.45 5.95C26.42 6.2 27.1 7.08 27.1 8.08V15.1C27.1 21.75 22.55 26.95 16.58 28.92C16.2 29.04 15.8 29.04 15.42 28.92C9.45 26.95 4.9 21.75 4.9 15.1V8.08C4.9 7.08 5.58 6.2 6.55 5.95C10.15 5.05 16 3 16 3Z"
        fill="#15803D"
      />
      {/* Subtle secondary green facet for balanced architectural depth */}
      <path
        d="M16 3C16 3 21.85 5.05 25.45 5.95C26.42 6.2 27.1 7.08 27.1 8.08V15.1C27.1 21.75 22.55 26.95 16.58 28.92C16.39 28.98 16.19 29.01 16 29.01V3Z"
        fill="#14532D"
        fillOpacity="0.24"
      />
      {/* Clean resolved civic checkmark */}
      <path
        d="M11.1 16.15L14.35 19.4L21.15 12.45"
        stroke="#FFFFFF"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (surface === "dark") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-[10px] border border-[#DCFCE7]/85 bg-[#F0FDF4] p-1",
          className
        )}
      >
        {svgMark}
      </span>
    );
  }

  return svgMark;
}

export function CivicCareLogo({
  variant = "compact",
  surface = "light",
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

  return (
    <span className={cn("inline-flex items-center gap-2.5 shrink-0", className)}>
      <CivicCareSymbol
        size={surface === "dark" ? Math.max(20, resolvedSize - 6) : resolvedSize}
        surface={surface}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[16px] sm:text-[17px] font-semibold tracking-[-0.02em] transition-colors",
            surface === "dark"
              ? "text-[#FAFAFA]"
              : "text-[#171717] group-hover:text-[#15803D]",
            wordmarkClassName
          )}
        >
          CivicCare
        </span>
        {shouldShowSubtitle ? (
          <span
            className={cn(
              "mt-1 text-[11px] font-medium tracking-normal",
              surface === "dark" ? "text-[#A3A3A3]" : "text-[#737373]"
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
