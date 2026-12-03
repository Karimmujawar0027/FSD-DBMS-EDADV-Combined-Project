"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, LocateFixed, MapPin, Search, X } from "lucide-react";
import type { MapCoordinate } from "@/types";
import { SOLAPUR_DEFAULT_ZOOM, SOLAPUR_MAP_CENTER, SOLAPUR_WARDS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CivicMap } from "@/components/maps/CivicMap";
import { formatCoordinates } from "@/components/maps/map-utils";

interface LocationPickerProps {
  wardId: string;
  selectedPosition: MapCoordinate | null;
  onPositionChange: (coords: MapCoordinate | null) => void;
  onAddressHint?: (suggestedAddress: string) => void;
}

export function LocationPicker({
  wardId,
  selectedPosition,
  onPositionChange,
  onAddressHint,
}: LocationPickerProps) {
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [viewport, setViewport] = useState<{
    center: MapCoordinate;
    zoom: number;
  }>({
    center: SOLAPUR_MAP_CENTER,
    zoom: SOLAPUR_DEFAULT_ZOOM,
  });

  const selectedWard = SOLAPUR_WARDS.find((w) => w.id === wardId);

  const handleUseWardCentroid = () => {
    if (!selectedWard?.center) {
      setViewport({ center: SOLAPUR_MAP_CENTER, zoom: SOLAPUR_DEFAULT_ZOOM });
      setSearchFeedback("Centered map on Solapur. Click anywhere on the map to place a pin.");
      return;
    }
    onPositionChange(selectedWard.center);
    setViewport({ center: selectedWard.center, zoom: 15 });
    setSearchFeedback(`Pinned near ${selectedWard.name}. Drag the pin to adjust.`);
  };

  const handleLocationSearch = async (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = searchText.trim();
    if (!trimmed) {
      setSearchFeedback("Enter a Solapur road, chowk, or landmark to search.");
      return;
    }

    // Check matching built-in Solapur wards first for instant offline-safe hit
    const localWardMatch = SOLAPUR_WARDS.find((w) =>
      w.name.toLowerCase().includes(trimmed.toLowerCase())
    );
    if (localWardMatch?.center) {
      onPositionChange(localWardMatch.center);
      setViewport({ center: localWardMatch.center, zoom: 15 });
      setSearchFeedback(`Matched ${localWardMatch.name} (approximate center). Drag pin to refine.`);
      return;
    }

    setSearching(true);
    setSearchFeedback(null);

    try {
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.searchParams.set("q", `${trimmed}, Solapur, Maharashtra, India`);
      url.searchParams.set("format", "json");
      url.searchParams.set("limit", "1");
      url.searchParams.set("viewbox", "75.82,17.75,75.99,17.58");

      const response = await fetch(url.toString(), {
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Geocoding returned ${response.status}`);
      }

      const results = (await response.json()) as Array<{
        lat: string;
        lon: string;
        display_name?: string;
      }>;

      if (!results || results.length === 0) {
        setSearchFeedback(
          "No matching Solapur landmark found. Click directly on the map to place your pin."
        );
        return;
      }

      const lat = Number.parseFloat(results[0].lat);
      const lng = Number.parseFloat(results[0].lon);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        const nextPos = {
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
        };
        onPositionChange(nextPos);
        setViewport({ center: nextPos, zoom: 16 });
        setSearchFeedback("Pin moved to search match. Drag pin to fine-tune the exact spot.");
        if (onAddressHint && results[0].display_name) {
          const shortDisplay = results[0].display_name
            .split(",")
            .slice(0, 3)
            .join(", ")
            .trim();
          onAddressHint(shortDisplay);
        }
      }
    } catch {
      setSearchFeedback(
        "Location lookup is currently unavailable. Click or drag directly on the Solapur map below."
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-main)] p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-navy)]">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--color-navy)]">
              Pin Exact Issue Location in Solapur
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Click anywhere on the map or drag the marker to attach latitude &amp; longitude coordinates.
            </p>
          </div>
        </div>

        {selectedPosition ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-primary)] bg-[var(--color-primary)] px-3 py-1 text-xs font-semibold text-[#FFFFFF]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pin Confirmed</span>
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)]">
            Optional GPS Pin
          </span>
        )}
      </div>

      {/* Location Search & Quick Snap */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-[11px] left-3 z-10 h-4 w-4 text-[var(--color-text-muted)]"
            aria-hidden="true"
          />
          <Input
            id="report-map-search"
            aria-label="Search Solapur landmark for map pin"
            placeholder="Search Solapur chowk, road, or ward (e.g. Saat Rasta)..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void handleLocationSearch();
              }
            }}
            className="pl-9 bg-[var(--color-surface)]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void handleLocationSearch()}
            disabled={searching}
          >
            {searching ? "Locating..." : "Find Place"}
          </Button>
          {selectedWard?.center ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleUseWardCentroid}
              className="bg-[var(--color-surface)]"
            >
              <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pin Ward {selectedWard.number}</span>
            </Button>
          ) : null}
        </div>
      </div>

      {searchFeedback ? (
        <p className="text-xs text-[var(--color-text-secondary)]">{searchFeedback}</p>
      ) : null}

      {/* Interactive Map */}
      <CivicMap
        center={selectedPosition ?? viewport.center}
        zoom={selectedPosition ? Math.max(viewport.zoom, 15) : viewport.zoom}
        pickerMode
        pickerPosition={selectedPosition}
        onPickerChange={(coords) => {
          onPositionChange(coords);
          setSearchFeedback("Location pinned. You can drag the marker anytime to refine.");
        }}
        heightClassName="h-[300px] sm:h-[340px]"
      />

      {/* Coordinate Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[var(--color-text-secondary)]">
            Coordinates:
          </span>
          {selectedPosition ? (
            <span className="font-mono font-semibold text-[var(--color-navy)] tabular-nums">
              {formatCoordinates(selectedPosition)}
            </span>
          ) : (
            <span className="text-[var(--color-text-muted)]">
              Not pinned yet — click anywhere on the Solapur map
            </span>
          )}
        </div>

        {selectedPosition ? (
          <button
            type="button"
            onClick={() => {
              onPositionChange(null);
              setSearchFeedback(null);
            }}
            className="inline-flex items-center gap-1 font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Pin</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
