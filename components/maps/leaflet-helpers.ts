import L from "leaflet";
import type { CategorySlug, ComplaintRecord } from "@/types";

let defaultIconsConfigured = false;

/**
 * Ensures Leaflet's default marker class does not request missing relative PNG assets
 * when bundled in Next.js static exports, while keeping custom divIcons as primary.
 */
export function ensureLeafletDefaults() {
  if (defaultIconsConfigured || typeof window === "undefined") {
    return;
  }

  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "",
    iconUrl: "",
    shadowUrl: "",
  });

  defaultIconsConfigured = true;
}

const CATEGORY_SVG_GLYPHS: Record<CategorySlug, string> = {
  roads:
    '<path d="M4 19L8 5M16 5l4 14M12 7v2M12 13v3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  garbage:
    '<path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  water:
    '<path d="M12 4.5C9 8.2 7 11.1 7 14a5 5 0 0 0 10 0c0-2.9-2-5.8-5-9.5Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  streetlights:
    '<path d="M9 18h6M10 21h4M12 3a5 5 0 0 0-3 9c.7.6 1 1.4 1 2h4c0-.6.3-1.4 1-2a5 5 0 0 0-3-9Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  drainage:
    '<path d="M3 9c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M3 15c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  infrastructure:
    '<path d="M5 20V6l7-3 7 3v14M9 10h2M13 10h2M9 14h2M13 14h2M10 20v-3h4v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
};

export function createComplaintMarkerIcon(
  complaint: ComplaintRecord,
  isSelected = false
): L.DivIcon {
  const isResolved = complaint.status === "resolved";
  const isCriticalOrHigh =
    complaint.severity === "critical" || complaint.severity === "high";

  const bg = isResolved
    ? "#FFFFFF"
    : isCriticalOrHigh
      ? "#171717"
      : complaint.status === "in_progress"
        ? "#262626"
        : "#404040";

  const fg = isResolved ? "#171717" : "#FAFAFA";
  const borderColor = isResolved ? "#525252" : "#FFFFFF";
  const ring = isSelected
    ? "0 0 0 4px rgba(23,23,23,0.22), 0 6px 14px rgba(10,10,10,0.28)"
    : isCriticalOrHigh && !isResolved
      ? "0 0 0 3px rgba(23,23,23,0.16), 0 4px 10px rgba(10,10,10,0.22)"
      : "0 3px 8px rgba(10,10,10,0.18)";

  const glyph = CATEGORY_SVG_GLYPHS[complaint.category];
  const size = isSelected ? 36 : 30;
  const anchor = size / 2;

  return L.divIcon({
    className: "civic-div-icon",
    iconSize: [size, size],
    iconAnchor: [anchor, anchor],
    popupAnchor: [0, -anchor - 2],
    html: `
      <div style="
        width:${size}px;
        height:${size}px;
        border-radius:9999px;
        background:${bg};
        color:${fg};
        border:2px solid ${borderColor};
        box-shadow:${ring};
        display:flex;
        align-items:center;
        justify-content:center;
        transition:transform 150ms ease;
      " title="${complaint.referenceId} — ${complaint.categoryLabel}">
        <svg viewBox="0 0 24 24" width="${isSelected ? 17 : 15}" height="${isSelected ? 17 : 15}" fill="none" aria-hidden="true">
          ${glyph}
        </svg>
      </div>
    `,
  });
}

export function createPickerMarkerIcon(): L.DivIcon {
  return L.divIcon({
    className: "civic-div-icon",
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    popupAnchor: [0, -36],
    html: `
      <div style="position:relative;width:34px;height:42px;display:flex;align-items:flex-start;justify-content:center;">
        <svg viewBox="0 0 34 42" width="34" height="42" fill="none" aria-hidden="true" style="filter:drop-shadow(0 4px 8px rgba(10,10,10,0.28));">
          <path d="M17 2C9.82 2 4 7.82 4 15c0 9.75 13 24 13 24s13-14.25 13-24C30 7.82 24.18 2 17 2Z" fill="#171717" stroke="#FFFFFF" stroke-width="2.2"/>
          <circle cx="17" cy="15" r="5" fill="#FFFFFF"/>
        </svg>
      </div>
    `,
  });
}

export function createClusterMarkerIcon(count: number): L.DivIcon {
  return L.divIcon({
    className: "civic-div-icon",
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -18],
    html: `
      <div style="
        width:38px;
        height:38px;
        border-radius:9999px;
        background:#171717;
        color:#FAFAFA;
        border:2.5px solid #FFFFFF;
        box-shadow:0 0 0 3px rgba(23,23,23,0.16), 0 4px 12px rgba(10,10,10,0.22);
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:12px;
        font-weight:700;
        letter-spacing:-0.02em;
      ">${count}</div>
    `,
  });
}

export function createWardSummaryIcon(
  wardNumber: number,
  count: number
): L.DivIcon {
  return L.divIcon({
    className: "civic-div-icon",
    iconSize: [44, 30],
    iconAnchor: [22, 15],
    popupAnchor: [0, -16],
    html: `
      <div style="
        height:30px;
        min-width:44px;
        padding:0 8px;
        border-radius:9999px;
        background:#171717;
        color:#FAFAFA;
        border:2px solid #FFFFFF;
        box-shadow:0 4px 10px rgba(10,10,10,0.22);
        display:inline-flex;
        align-items:center;
        justify-content:center;
        gap:4px;
        font-size:11px;
        font-weight:700;
        white-space:nowrap;
      ">
        <span style="color:#A3A3A3;font-weight:600;">W${wardNumber}</span>
        <span>${count}</span>
      </div>
    `,
  });
}
