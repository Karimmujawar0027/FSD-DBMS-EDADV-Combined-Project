import type { ComplaintRecord, MapCoordinate } from "@/types";
import { SOLAPUR_MAP_CENTER, SOLAPUR_WARDS } from "@/lib/constants";

export const OSM_TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

export interface WardMapSummary {
  wardId: string;
  wardNumber: number;
  wardName: string;
  zone: string;
  lat: number;
  lng: number;
  totalCount: number;
  activeCount: number;
  resolvedCount: number;
}

export interface PositionedComplaint {
  complaint: ComplaintRecord;
  position: MapCoordinate;
  isEstimated: boolean;
}

export interface MarkerClusterGroup {
  id: string;
  position: MapCoordinate;
  items: PositionedComplaint[];
}

export function hasExplicitCoordinates(complaint: ComplaintRecord): boolean {
  return (
    typeof complaint.latitude === "number" &&
    Number.isFinite(complaint.latitude) &&
    typeof complaint.longitude === "number" &&
    Number.isFinite(complaint.longitude)
  );
}

export function resolveComplaintPosition(
  complaint: ComplaintRecord
): { lat: number; lng: number; isEstimated: boolean } | null {
  if (hasExplicitCoordinates(complaint)) {
    return {
      lat: complaint.latitude as number,
      lng: complaint.longitude as number,
      isEstimated: Boolean(complaint.isDemoCoordinates),
    };
  }

  const ward = SOLAPUR_WARDS.find((item) => item.id === complaint.wardId);
  if (ward?.center) {
    return {
      lat: ward.center.lat,
      lng: ward.center.lng,
      isEstimated: true,
    };
  }

  return null;
}

/**
 * Deterministic grid clustering for zoomed-out map states so crowded
 * neighborhood markers remain readable and expandable on click.
 */
export function clusterPositionedComplaints(
  items: PositionedComplaint[],
  zoom: number
): MarkerClusterGroup[] {
  if (zoom >= 13 || items.length <= 1) {
    return items.map((item) => ({
      id: item.complaint.id,
      position: item.position,
      items: [item],
    }));
  }

  const cellSize = zoom <= 11 ? 0.025 : 0.012;
  const buckets = new Map<string, PositionedComplaint[]>();

  for (const item of items) {
    const gx = Math.floor(item.position.lat / cellSize);
    const gy = Math.floor(item.position.lng / cellSize);
    const key = `${gx}:${gy}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.push(item);
    } else {
      buckets.set(key, [item]);
    }
  }

  const groups: MarkerClusterGroup[] = [];
  buckets.forEach((groupItems, key) => {
    const avgLat =
      groupItems.reduce((sum, item) => sum + item.position.lat, 0) /
      groupItems.length;
    const avgLng =
      groupItems.reduce((sum, item) => sum + item.position.lng, 0) /
      groupItems.length;
    groups.push({
      id: `cluster-${key}`,
      position: { lat: avgLat, lng: avgLng },
      items: groupItems,
    });
  });

  return groups;
}

export function formatCoordinates(coords: MapCoordinate): string {
  return `${coords.lat.toFixed(4)}° N, ${coords.lng.toFixed(4)}° E`;
}

export { SOLAPUR_MAP_CENTER };
