"use client";

import "leaflet/dist/leaflet.css";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type L from "leaflet";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { ArrowUpRight, LocateFixed, MapPin } from "lucide-react";
import type { ComplaintRecord, MapCoordinate } from "@/types";
import { SOLAPUR_DEFAULT_ZOOM, SOLAPUR_MAP_CENTER } from "@/lib/constants";
import { cn, formatCivicDate } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/Button";
import { SeverityBadge, StatusBadge } from "@/components/common/StatusBadge";
import {
  createClusterMarkerIcon,
  createComplaintMarkerIcon,
  createPickerMarkerIcon,
  createWardSummaryIcon,
  ensureLeafletDefaults,
} from "@/components/maps/leaflet-helpers";
import {
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  clusterPositionedComplaints,
  formatCoordinates,
  resolveComplaintPosition,
  type PositionedComplaint,
  type WardMapSummary,
} from "@/components/maps/map-utils";

export type { WardMapSummary };

export interface CivicMapProps {
  complaints?: ComplaintRecord[];
  wardSummaries?: WardMapSummary[];
  center?: MapCoordinate;
  zoom?: number;
  heightClassName?: string;
  className?: string;
  selectedComplaintId?: string | null;
  onSelectComplaint?: (complaint: ComplaintRecord) => void;
  pickerMode?: boolean;
  pickerPosition?: MapCoordinate | null;
  onPickerChange?: (coords: MapCoordinate) => void;
  showResetControl?: boolean;
  enableClustering?: boolean;
  interactive?: boolean;
  missingCoordinatesMessage?: string;
}

function MapViewportController({
  center,
  zoom,
  resetSignal,
  onZoomChange,
}: {
  center: MapCoordinate;
  zoom: number;
  resetSignal: number;
  onZoomChange: (zoom: number) => void;
}) {
  const map = useMap();
  const prevTargetRef = useRef<{ lat: number; lng: number; zoom: number; reset: number }>({
    lat: center.lat,
    lng: center.lng,
    zoom,
    reset: resetSignal,
  });

  useMapEvents({
    zoomend: () => {
      onZoomChange(map.getZoom());
    },
  });

  useEffect(() => {
    const prev = prevTargetRef.current;
    const centerChanged =
      Math.abs(prev.lat - center.lat) > 0.0001 ||
      Math.abs(prev.lng - center.lng) > 0.0001;
    const zoomChanged = prev.zoom !== zoom;
    const resetTriggered = prev.reset !== resetSignal;

    if (centerChanged || zoomChanged || resetTriggered) {
      map.setView([center.lat, center.lng], zoom, { animate: true });
      prevTargetRef.current = {
        lat: center.lat,
        lng: center.lng,
        zoom,
        reset: resetSignal,
      };
    }
  }, [center.lat, center.lng, zoom, resetSignal, map]);

  return null;
}

function PickerClickHandler({
  enabled,
  onPick,
}: {
  enabled: boolean;
  onPick?: (coords: MapCoordinate) => void;
}) {
  useMapEvents({
    click: (event) => {
      if (!enabled || !onPick) {
        return;
      }
      onPick({
        lat: Number(event.latlng.lat.toFixed(6)),
        lng: Number(event.latlng.lng.toFixed(6)),
      });
    },
  });

  return null;
}

function ClusterZoomMarker({
  position,
  count,
  onExpand,
}: {
  position: MapCoordinate;
  count: number;
  onExpand: (map: L.Map) => void;
}) {
  const map = useMap();

  return (
    <Marker
      position={[position.lat, position.lng]}
      icon={createClusterMarkerIcon(count)}
      eventHandlers={{
        click: () => onExpand(map),
      }}
    />
  );
}

export default function CivicMapCanvas({
  complaints = [],
  wardSummaries,
  center = SOLAPUR_MAP_CENTER,
  zoom = SOLAPUR_DEFAULT_ZOOM,
  heightClassName = "h-[460px]",
  className,
  selectedComplaintId,
  onSelectComplaint,
  pickerMode = false,
  pickerPosition = null,
  onPickerChange,
  showResetControl = true,
  enableClustering = false,
  interactive = true,
  missingCoordinatesMessage,
}: CivicMapProps) {
  ensureLeafletDefaults();

  const [currentZoom, setCurrentZoom] = useState(zoom);
  const [resetSignal, setResetSignal] = useState(0);

  const positionedComplaints = useMemo<PositionedComplaint[]>(() => {
    const resolved: PositionedComplaint[] = [];
    for (const complaint of complaints) {
      const pos = resolveComplaintPosition(complaint);
      if (pos) {
        resolved.push({
          complaint,
          position: { lat: pos.lat, lng: pos.lng },
          isEstimated: pos.isEstimated,
        });
      }
    }
    return resolved;
  }, [complaints]);

  const unlocatedCount = complaints.length - positionedComplaints.length;

  const markerGroups = useMemo(() => {
    if (!enableClustering) {
      return positionedComplaints.map((item) => ({
        id: item.complaint.id,
        position: item.position,
        items: [item],
      }));
    }
    return clusterPositionedComplaints(positionedComplaints, currentZoom);
  }, [positionedComplaints, enableClustering, currentZoom]);

  const handleResetToSolapur = () => {
    setResetSignal((prev) => prev + 1);
    setCurrentZoom(SOLAPUR_DEFAULT_ZOOM);
  };

  const effectiveCenter =
    resetSignal > 0 ? SOLAPUR_MAP_CENTER : center;
  const effectiveZoom =
    resetSignal > 0 ? SOLAPUR_DEFAULT_ZOOM : zoom;

  return (
    <div
      className={cn(
        "civic-map-shell overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-secondary)]",
        heightClassName,
        className
      )}
    >
      <MapContainer
        center={[effectiveCenter.lat, effectiveCenter.lng]}
        zoom={effectiveZoom}
        scrollWheelZoom={interactive}
        dragging={interactive}
        doubleClickZoom={interactive}
        touchZoom={interactive}
        keyboard={interactive}
        className="civic-leaflet-map h-full w-full"
        aria-label="Solapur interactive civic issue map"
      >
        <TileLayer
          url={OSM_TILE_URL}
          attribution={OSM_ATTRIBUTION}
          maxZoom={19}
        />

        <MapViewportController
          center={effectiveCenter}
          zoom={effectiveZoom}
          resetSignal={resetSignal}
          onZoomChange={setCurrentZoom}
        />

        {pickerMode ? (
          <PickerClickHandler enabled={pickerMode} onPick={onPickerChange} />
        ) : null}

        {pickerMode && pickerPosition ? (
          <Marker
            position={[pickerPosition.lat, pickerPosition.lng]}
            icon={createPickerMarkerIcon()}
            draggable={Boolean(onPickerChange)}
            eventHandlers={
              onPickerChange
                ? {
                    dragend: (event) => {
                      const marker = event.target as L.Marker;
                      const latLng = marker.getLatLng();
                      onPickerChange({
                        lat: Number(latLng.lat.toFixed(6)),
                        lng: Number(latLng.lng.toFixed(6)),
                      });
                    },
                  }
                : undefined
            }
          >
            <Popup>
              <div className="p-3 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Selected Issue Pin
                </p>
                <p className="text-xs font-semibold text-[var(--color-navy)] tabular-nums">
                  {formatCoordinates(pickerPosition)}
                </p>
                <p className="text-[11px] text-[var(--color-text-secondary)]">
                  Drag pin or click anywhere on the map to fine-tune.
                </p>
              </div>
            </Popup>
          </Marker>
        ) : null}

        {wardSummaries?.map((ward) => (
          <Marker
            key={ward.wardId}
            position={[ward.lat, ward.lng]}
            icon={createWardSummaryIcon(ward.wardNumber, ward.totalCount)}
          >
            <Popup>
              <div className="p-3.5 space-y-2.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    {ward.zone} • Demo Location Centroid
                  </p>
                  <h4 className="mt-0.5 text-sm font-semibold text-[var(--color-navy)]">
                    {ward.wardName}
                  </h4>
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-2 text-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)]">
                      Total
                    </p>
                    <p className="text-sm font-bold text-[var(--color-navy)] tabular-nums">
                      {ward.totalCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)]">
                      Active
                    </p>
                    <p className="text-sm font-bold text-[var(--color-navy)] tabular-nums">
                      {ward.activeCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)]">
                      Resolved
                    </p>
                    <p className="text-sm font-bold text-[var(--color-navy)] tabular-nums">
                      {ward.resolvedCount}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/map?ward=${encodeURIComponent(ward.wardId)}`}
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "sm" }),
                    "w-full justify-between"
                  )}
                >
                  <span>Inspect Ward on Map</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}

        {markerGroups.map((group) => {
          if (group.items.length > 1) {
            return (
              <ClusterZoomMarker
                key={group.id}
                position={group.position}
                count={group.items.length}
                onExpand={(map) => {
                  map.setView(
                    [group.position.lat, group.position.lng],
                    Math.min(map.getZoom() + 2, 16),
                    { animate: true }
                  );
                }}
              />
            );
          }

          const entry = group.items[0];
          const complaint = entry.complaint;
          const isSelected = selectedComplaintId === complaint.id;

          return (
            <Marker
              key={complaint.id}
              position={[entry.position.lat, entry.position.lng]}
              icon={createComplaintMarkerIcon(complaint, isSelected)}
              eventHandlers={
                onSelectComplaint
                  ? {
                      click: () => onSelectComplaint(complaint),
                    }
                  : undefined
              }
            >
              <Popup>
                <div className="p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pr-6">
                    <span className="font-mono text-[11px] font-semibold text-[var(--color-navy)]">
                      {complaint.referenceId}
                    </span>
                    <SeverityBadge severity={complaint.severity} />
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold leading-snug text-[var(--color-navy)]">
                      {complaint.title}
                    </h4>
                    <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                      {complaint.categoryLabel}
                    </p>
                  </div>

                  <div className="space-y-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-2 text-[11px] text-[var(--color-text-secondary)]">
                    <p className="font-medium text-[var(--color-navy)]">
                      {complaint.wardName}
                    </p>
                    <p className="line-clamp-1">{complaint.address}</p>
                    <p className="text-[10px] text-[var(--color-text-muted)]">
                      Submitted {formatCivicDate(complaint.submittedAt)}
                      {entry.isEstimated ? " • Approx. demo pin" : ""}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <StatusBadge status={complaint.status} />
                    <Link
                      href={`/track?ref=${encodeURIComponent(complaint.referenceId)}`}
                      className={cn(
                        buttonVariants({ variant: "primary", size: "sm" }),
                        "h-8 px-2.5 text-xs"
                      )}
                    >
                      <span>View Complaint</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {showResetControl ? (
        <div className="pointer-events-none absolute top-3 right-3 z-[400] flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetToSolapur}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)]/95 px-2.5 py-1.5 text-xs font-medium text-[var(--color-navy)] shadow-[0_2px_8px_rgba(10,10,10,0.08)] backdrop-blur-xs transition-colors hover:bg-[var(--color-bg-secondary)]"
            title="Re-center map on Solapur city"
          >
            <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset to Solapur</span>
          </button>
        </div>
      ) : null}

      {complaints.length > 0 && unlocatedCount === complaints.length && !wardSummaries ? (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[400] flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)]/95 px-3 py-1.5 text-xs text-[var(--color-text-secondary)] shadow-sm">
            <MapPin className="h-3.5 w-3.5 text-[var(--color-navy)]" aria-hidden="true" />
            <span>
              {missingCoordinatesMessage ??
                "Exact coordinates unavailable; showing Solapur city overview."}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
