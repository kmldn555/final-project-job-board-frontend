// [FE] src/components/modals/LeafletLocationPicker.tsx
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface LeafletLocationPickerProps {
  latitude?: number;
  longitude?: number;
  onPickLocation: (lat: number, lng: number) => void;
}

const DEFAULT_CENTER: [number, number] = [-6.2088, 106.8456]; // Jakarta

export const LeafletLocationPicker = ({
  latitude,
  longitude,
  onPickLocation,
}: LeafletLocationPickerProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const center: [number, number] =
      latitude !== undefined && longitude !== undefined ? [latitude, longitude] : DEFAULT_CENTER;

    const map = L.map(containerRef.current).setView(center, 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);

    if (latitude !== undefined && longitude !== undefined) {
      markerRef.current = L.circleMarker(center, { radius: 8, color: "#0b1f3a", fillColor: "#f5b301", fillOpacity: 1 }).addTo(map);
    }

    map.on("click", (e: L.LeafletMouseEvent) => {
      const lat = Number(e.latlng.lat.toFixed(6));
      const lng = Number(e.latlng.lng.toFixed(6));
      if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
      else markerRef.current = L.circleMarker([lat, lng], { radius: 8, color: "#0b1f3a", fillColor: "#f5b301", fillOpacity: 1 }).addTo(map);
      onPickLocation(lat, lng);
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-ink">Pin Exact Location (Click on Map)</span>
        <span className="text-ink-3">
          {latitude !== undefined && longitude !== undefined
            ? `Lat: ${latitude}, Lng: ${longitude}`
            : "No coordinates selected"}
        </span>
      </div>
      <div ref={containerRef} className="h-44 w-full rounded-xl border border-line z-0" />
    </div>
  );
};