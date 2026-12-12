import { useEffect } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { Coordinates } from "../../lib/geo";

interface LocationMapProps {
  value: Coordinates | null;
  onChange: (coords: Coordinates) => void;
  heightClassName?: string;
  className?: string;
}

const INDONESIA_CENTER: [number, number] = [-2.5489, 118.0149];

const pinIcon = L.divIcon({
  className: "",
  html: `<span style="display:flex;height:30px;width:30px;align-items:center;justify-content:center;border-radius:9999px;background:#111827;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(15,23,42,.4);"><span style="height:8px;width:8px;border-radius:9999px;background:#22c55e;"></span></span>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

function ClickHandler({
  onChange,
}: {
  onChange: (coords: Coordinates) => void;
}) {
  useMapEvents({
    click(event) {
      onChange({
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6)),
      });
    },
  });

  return null;
}

function ViewSync({ value }: { value: Coordinates | null }) {
  const map = useMap();

  useEffect(() => {
    if (!value) return;

    const target: [number, number] = [value.latitude, value.longitude];
    const zoom = Math.max(map.getZoom(), 13);
    map.setView(target, zoom, { animate: true });
  }, [map, value]);

  useEffect(() => {
    // Leaflet menghitung ukuran container setelah paint pertama.
    const timer = window.setTimeout(() => map.invalidateSize(), 150);
    return () => window.clearTimeout(timer);
  }, [map]);

  return null;
}

export default function LocationMap({
  value,
  onChange,
  heightClassName = "h-64",
  className = "",
}: LocationMapProps) {
  const center: [number, number] = value
    ? [value.latitude, value.longitude]
    : INDONESIA_CENTER;

  return (
    <div
      className={`relative z-0 overflow-hidden rounded-xl border border-line ${heightClassName} ${className}`}
    >
      <MapContainer
        center={center}
        zoom={value ? 13 : 5}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onChange={onChange} />
        <ViewSync value={value} />
        {value && (
          <Marker
            position={[value.latitude, value.longitude]}
            icon={pinIcon}
            draggable
            eventHandlers={{
              dragend(event) {
                const latlng = (event.target as L.Marker).getLatLng();
                onChange({
                  latitude: Number(latlng.lat.toFixed(6)),
                  longitude: Number(latlng.lng.toFixed(6)),
                });
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
