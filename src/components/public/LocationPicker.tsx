"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, LocateFixed, Loader2, ExternalLink, ChevronDown } from "lucide-react";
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

// Default center: Whitefield / East Bengaluru corridor
const DEFAULT_CENTER: [number, number] = [12.9698, 77.7499];

export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [mapOpen, setMapOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);
  const [geoError, setGeoError] = useState("");

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  const reverseGeocode = async (lat: number, lng: number) => {
    setResolvingAddress(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          lat
        )}&lon=${encodeURIComponent(lng)}`,
        {
          headers: {
            Accept: "application/json",
          },
        }
      );
      if (!res.ok) return;
      const data = await res.json();
      const displayName = (data?.display_name || "").trim();
      if (displayName) {
        onChange({
          address: displayName,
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
        onChange({
          address: valueRef.current.address,
          lat: Number(pos.lat.toFixed(6)),
          lng: Number(pos.lng.toFixed(6)),
        });
        reverseGeocode(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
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
        onChange({ address: valueRef.current.address, lat, lng });
        reverseGeocode(lat, lng);
      });

      // Ensure proper sizing once rendered inside animated container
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

  const handleUseLiveLocation = () => {
    setGeoError("");
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGeoError("Location is not supported on this browser. Please type your address below.");
      return;
    }

    setLocating(true);
    setMapOpen(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        onChange({ address: valueRef.current.address, lat, lng });

        try {
          const leafletModule = await import("leaflet");
          const L = leafletModule.default || leafletModule;
          if (mapInstanceRef.current) {
            placePin(lat, lng, L);
          }
        } catch {}

        await reverseGeocode(lat, lng);
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("Location permission denied. Tap on the map or type your address manually.");
        } else {
          setGeoError("Could not detect live location. Tap on the map to drop your pin.");
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  };

  const hasPin = typeof value.lat === "number" && typeof value.lng === "number";
  const mapsPreviewUrl = hasPin
    ? `https://www.google.com/maps/dir/?api=1&destination=${value.lat},${value.lng}`
    : null;

  return (
    <div className="space-y-2.5">
      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
        Home-Visit Address / Map Pin (Optional)
      </label>

      {/* Action Row: Live Location + Toggle Map */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleUseLiveLocation}
          disabled={locating}
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-2xl bg-[#4f8a0f] hover:bg-[#3f710a] text-white px-3 py-2 text-xs font-bold shadow-xs active:scale-95 transition-all disabled:opacity-60 cursor-pointer"
        >
          {locating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
          ) : (
            <LocateFixed className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="truncate">{locating ? "Locating..." : "Live Location"}</span>
        </button>

        <button
          type="button"
          onClick={() => setMapOpen((prev) => !prev)}
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-2xl border-2 border-brand-green/30 bg-brand-green/8 hover:bg-brand-green/12 text-brand-green px-3 py-2 text-xs font-bold transition-all cursor-pointer"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{mapOpen ? "Hide Map" : "Pick on Map"}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
              mapOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {geoError && (
        <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          {geoError}
        </p>
      )}

      {/* Expandable OpenStreetMap Picker */}
      {mapOpen && (
        <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 space-y-0">
          <div ref={mapContainerRef} className="h-56 w-full z-0" />
          <div className="bg-slate-50 px-3 py-1.5 border-t border-slate-200 flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-500">
            <span>Tap anywhere or drag pin to your gate</span>
            {resolvingAddress && (
              <span className="inline-flex items-center gap-1 text-brand-green">
                <Loader2 className="h-3 w-3 animate-spin" /> Finding address...
              </span>
            )}
          </div>
        </div>
      )}

      {/* Pin Saved Indicator */}
      {hasPin && mapsPreviewUrl && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-homefit-green/10 border border-homefit-green/30 px-3 py-2 text-[11px]">
          <span className="font-bold text-[#4f8a0f] truncate">
            ✓ Pin saved ({value.lat?.toFixed(4)}, {value.lng?.toFixed(4)})
          </span>
          <a
            href={mapsPreviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-brand-green hover:underline shrink-0"
          >
            <span>Open Map</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}

      {/* Address / Flat / Landmark Text Input */}
      <div className="relative">
        <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
        <textarea
          name="patientAddress"
          rows={2}
          value={value.address}
          onChange={(e) => onChange({ ...value, address: e.target.value })}
          placeholder="Flat / Floor, Apartment name, Gate or Landmark..."
          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/50 pl-11 pr-4 py-3 text-xs font-semibold outline-none focus:border-brand-green transition-colors text-slate-900"
        />
      </div>
    </div>
  );
}
