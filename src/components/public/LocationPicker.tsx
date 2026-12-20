"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  MapPin,
  LocateFixed,
  Loader2,
  ExternalLink,
  Search,
  X,
  Map as MapIcon,
} from "lucide-react";
import "leaflet/dist/leaflet.css";

interface LocationValue {
  address: string;
  lat?: number;
  lng?: number;
}

interface LocationPickerProps {
  value: LocationValue;
  onChange: (next: LocationValue) => void;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

// Default center: Whitefield / East Bengaluru corridor
const DEFAULT_CENTER: [number, number] = [12.9698, 77.7499];

function formatShortPlace(displayName: string): string {
  const parts = displayName
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.slice(0, 3).join(", ");
}

function combineAddress(landmark: string, areaLabel: string): string {
  const cleanLandmark = landmark.trim();
  const cleanArea = areaLabel.trim();
  if (cleanLandmark && cleanArea) return `${cleanLandmark} — ${cleanArea}`;
  return cleanLandmark || cleanArea;
}

export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [mapOpen, setMapOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);
  const [geoError, setGeoError] = useState("");

  // Search state
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [showResults, setShowResults] = useState(false);

  // Separate short pinned area label from user-entered landmark text
  const [pinnedLabel, setPinnedLabel] = useState("");
  const [landmark, setLandmark] = useState("");

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const landmarkRef = useRef(landmark);
  const pinnedLabelRef = useRef(pinnedLabel);
  const valueRef = useRef(value);
  landmarkRef.current = landmark;
  pinnedLabelRef.current = pinnedLabel;
  valueRef.current = value;

  // Close search dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Debounced OpenStreetMap Nominatim search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
            trimmed
          )}&limit=5&countrycodes=in`,
          {
            signal: controller.signal,
            headers: { Accept: "application/json" },
          }
        );
        if (!res.ok) return;
        const data: NominatimResult[] = await res.json();
        setResults(Array.isArray(data) ? data : []);
        setShowResults(true);
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const reverseGeocode = async (lat: number, lng: number) => {
    setResolvingAddress(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          lat
        )}&lon=${encodeURIComponent(lng)}`,
        {
          headers: { Accept: "application/json" },
        }
      );
      if (!res.ok) return;
      const data = await res.json();
      const shortName = formatShortPlace(data?.display_name || "");
      if (shortName) {
        setPinnedLabel(shortName);
        onChange({
          address: combineAddress(landmarkRef.current, shortName),
          lat,
          lng,
        });
      }
    } catch {
      // Keep coordinates even if reverse-geocoding fails temporarily
    } finally {
      setResolvingAddress(false);
    }
  };

  const placePin = (lat: number, lng: number, L: any) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const pinIcon = L.divIcon({
      className: "homefit-map-pin",
      html: `<div style="width:28px;height:28px;border-radius:9999px;background:#1a4b84;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(26,75,132,0.45);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#61a615;"></div></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      markerRef.current = L.marker([lat, lng], {
        draggable: true,
        icon: pinIcon,
      }).addTo(map);

      markerRef.current.on("dragend", () => {
        const pos = markerRef.current.getLatLng();
        const nextLat = Number(pos.lat.toFixed(6));
        const nextLng = Number(pos.lng.toFixed(6));
        onChange({
          address: combineAddress(landmarkRef.current, pinnedLabelRef.current),
          lat: nextLat,
          lng: nextLng,
        });
        reverseGeocode(nextLat, nextLng);
      });
    }

    map.setView([lat, lng], 16);
  };

  useEffect(() => {
    if (!mapOpen || !mapContainerRef.current || mapInstanceRef.current) return;

    let cancelled = false;

    import("leaflet").then((leafletModule) => {
      if (cancelled || !mapContainerRef.current) return;
      const L = leafletModule.default || leafletModule;

      const initialCenter: [number, number] =
        typeof valueRef.current.lat === "number" &&
        typeof valueRef.current.lng === "number"
          ? [valueRef.current.lat, valueRef.current.lng]
          : DEFAULT_CENTER;

      const map = L.map(mapContainerRef.current, {
        center: initialCenter,
        zoom: typeof valueRef.current.lat === "number" ? 16 : 12,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;

      if (
        typeof valueRef.current.lat === "number" &&
        typeof valueRef.current.lng === "number"
      ) {
        placePin(valueRef.current.lat, valueRef.current.lng, L);
      }

      map.on("click", (e: any) => {
        const lat = Number(e.latlng.lat.toFixed(6));
        const lng = Number(e.latlng.lng.toFixed(6));
        placePin(lat, lng, L);
        onChange({
          address: combineAddress(landmarkRef.current, pinnedLabelRef.current),
          lat,
          lng,
        });
        reverseGeocode(lat, lng);
      });

      setTimeout(() => map.invalidateSize(), 150);
    });

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapOpen]);

  const handleSelectResult = async (hit: NominatimResult) => {
    const lat = Number(parseFloat(hit.lat).toFixed(6));
    const lng = Number(parseFloat(hit.lon).toFixed(6));
    const shortName = formatShortPlace(hit.display_name);

    setGeoError("");
    setPinnedLabel(shortName);
    setQuery("");
    setResults([]);
    setShowResults(false);

    onChange({
      address: combineAddress(landmark, shortName),
      lat,
      lng,
    });

    if (mapInstanceRef.current) {
      try {
        const leafletModule = await import("leaflet");
        const L = leafletModule.default || leafletModule;
        placePin(lat, lng, L);
      } catch {}
    }
  };

  const handleUseLiveLocation = () => {
    setGeoError("");
    setShowResults(false);
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGeoError(
        "Location is not supported on this browser. Please search your area above."
      );
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));

        onChange({
          address: combineAddress(landmarkRef.current, pinnedLabelRef.current),
          lat,
          lng,
        });

        if (mapInstanceRef.current) {
          try {
            const leafletModule = await import("leaflet");
            const L = leafletModule.default || leafletModule;
            placePin(lat, lng, L);
          } catch {}
        }

        await reverseGeocode(lat, lng);
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            "Location permission denied. Search your area above or tap Map."
          );
        } else {
          setGeoError(
            "Could not detect live location. Search your area or tap Map."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  };

  const handleClearPin = () => {
    setPinnedLabel("");
    setGeoError("");
    if (markerRef.current && mapInstanceRef.current) {
      mapInstanceRef.current.removeLayer(markerRef.current);
      markerRef.current = null;
    }
    onChange({
      address: landmark.trim(),
      lat: undefined,
      lng: undefined,
    });
  };

  const handleLandmarkChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextLandmark = e.target.value;
    setLandmark(nextLandmark);
    onChange({
      address: combineAddress(nextLandmark, pinnedLabel),
      lat: value.lat,
      lng: value.lng,
    });
  };

  const hasPin = typeof value.lat === "number" && typeof value.lng === "number";
  const mapsPreviewUrl = hasPin
    ? `https://www.google.com/maps/dir/?api=1&destination=${value.lat},${value.lng}`
    : null;

  return (
    <div className="space-y-2.5">
      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
        Home-Visit Location (Optional)
      </label>

      {/* Single Compact Row: Search + Live Location Icon + Map Toggle */}
      <div className="flex items-center gap-2">
        <div ref={searchWrapRef} className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.trim().length >= 3) setShowResults(true);
            }}
            onFocus={() => {
              if (results.length > 0) setShowResults(true);
            }}
            placeholder="Search area, apartment, town..."
            aria-label="Search home-visit location"
            className="w-full min-h-[42px] rounded-2xl border border-slate-200/80 bg-slate-50/60 pl-9 pr-8 py-2 text-xs font-semibold text-slate-900 placeholder:text-slate-400 outline-none focus:border-brand-green focus:bg-white transition-colors"
          />
          {searching ? (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 animate-spin text-brand-green" />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setResults([]);
                setShowResults(false);
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}

          {/* Search Suggestions Dropdown */}
          {showResults && results.length > 0 && (
            <ul className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 max-h-56 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-lg divide-y divide-slate-100">
              {results.map((hit) => (
                <li key={hit.place_id}>
                  <button
                    type="button"
                    onClick={() => handleSelectResult(hit)}
                    className="w-full flex items-start gap-2.5 px-3 py-2.5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#4f8a0f] shrink-0 mt-0.5" />
                    <span className="text-xs font-semibold text-slate-700 leading-snug line-clamp-2">
                      {hit.display_name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {showResults &&
            !searching &&
            query.trim().length >= 3 &&
            results.length === 0 && (
              <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 rounded-2xl border border-slate-200 bg-white shadow-lg px-3 py-2.5 text-[11px] font-semibold text-slate-500">
                No matching places found. Try a nearby area or tap Map.
              </div>
            )}
        </div>

        {/* Icon-Only Live GPS Button */}
        <button
          type="button"
          onClick={handleUseLiveLocation}
          disabled={locating}
          title="Use live location"
          aria-label="Use live location"
          className="inline-flex min-h-[42px] w-[42px] shrink-0 items-center justify-center rounded-2xl bg-[#4f8a0f] hover:bg-[#3f710a] text-white shadow-xs active:scale-95 transition-all disabled:opacity-60 cursor-pointer"
        >
          {locating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LocateFixed className="h-4 w-4" />
          )}
        </button>

        {/* Compact Map Toggle */}
        <button
          type="button"
          onClick={() => setMapOpen((prev) => !prev)}
          title={mapOpen ? "Hide map" : "Adjust pin on map"}
          aria-label={mapOpen ? "Hide map" : "Adjust pin on map"}
          className={`inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-2xl border-2 px-3 text-xs font-bold transition-all cursor-pointer ${
            mapOpen
              ? "border-brand-green bg-brand-green text-white"
              : "border-brand-green/30 bg-brand-green/8 hover:bg-brand-green/12 text-brand-green"
          }`}
        >
          <MapIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{mapOpen ? "Hide" : "Map"}</span>
        </button>
      </div>

      {geoError && (
        <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          {geoError}
        </p>
      )}

      {/* Expandable OpenStreetMap Picker */}
      {mapOpen && (
        <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100">
          <div ref={mapContainerRef} className="h-52 w-full z-0" />
          <div className="bg-slate-50 px-3 py-1.5 border-t border-slate-200 flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-500">
            <span>Tap anywhere or drag pin to your exact gate</span>
            {resolvingAddress && (
              <span className="inline-flex items-center gap-1 text-brand-green">
                <Loader2 className="h-3 w-3 animate-spin" /> Finding...
              </span>
            )}
          </div>
        </div>
      )}

      {/* Compact Pin Saved Summary Card with Clear button */}
      {hasPin && mapsPreviewUrl && (
        <div className="flex items-start justify-between gap-2 rounded-xl bg-homefit-green/10 border border-homefit-green/30 px-3 py-2 text-[11px]">
          <div className="min-w-0 flex-1">
            <span className="font-bold text-[#4f8a0f] block truncate">
              ✓ {resolvingAddress ? "Detecting area..." : pinnedLabel || "Pin saved"}
            </span>
            <span className="text-[10px] font-medium text-slate-500">
              {value.lat?.toFixed(4)}, {value.lng?.toFixed(4)}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 pt-0.5">
            <a
              href={mapsPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-brand-green hover:underline"
            >
              <span>Open</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={handleClearPin}
              title="Clear pinned location"
              aria-label="Clear pinned location"
              className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-white/80 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200/80 transition-colors cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Clean Blank Landmark / Flat Input */}
      <div className="relative">
        <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
        <textarea
          name="patientAddress"
          rows={2}
          value={landmark}
          onChange={handleLandmarkChange}
          placeholder="Flat / Floor, Apartment name, Gate or Landmark (Optional)"
          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/50 pl-11 pr-4 py-3 text-xs font-semibold outline-none focus:border-brand-green focus:bg-white transition-colors text-slate-900 placeholder:text-slate-400"
        />
      </div>
    </div>
  );
}
