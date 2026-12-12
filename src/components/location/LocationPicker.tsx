import { LoaderCircle, LocateFixed, MapPin, RotateCcw } from "lucide-react";
import CityCombobox from "./CityCombobox";
import { findCityByCode, cityDisplayName, cityLabel } from "../../lib/geo";
import { useLocationStore } from "../../stores/locationStore";

interface LocationPickerProps {
  variant?: "panel" | "compact";
  className?: string;
  /** Sembunyikan teks bantuan di bawah kontrol. */
  hideHint?: boolean;
}

export default function LocationPicker({
  variant = "panel",
  className = "",
  hideHint = false,
}: LocationPickerProps) {
  const status = useLocationStore((state) => state.status);
  const error = useLocationStore((state) => state.error);
  const cityCode = useLocationStore((state) => state.cityCode);
  const cityName = useLocationStore((state) => state.cityName);
  const provinceName = useLocationStore((state) => state.provinceName);
  const source = useLocationStore((state) => state.source);
  const requestGps = useLocationStore((state) => state.requestGps);
  const setManualCity = useLocationStore((state) => state.setManualCity);
  const clearLocation = useLocationStore((state) => state.clearLocation);

  const isRequesting = status === "requesting";
  const city = findCityByCode(cityCode);
  const cityText = city
    ? cityDisplayName(city)
    : cityName ?? (cityCode ? "Lokasi terpilih" : null);

  const gpsButton = (
    <button
      type="button"
      onClick={() => void requestGps()}
      disabled={isRequesting}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-accent bg-accent-soft px-3 py-2 text-xs font-bold text-accent-ink transition hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-70"
    >
      {isRequesting ? (
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <LocateFixed className="h-4 w-4" aria-hidden="true" />
      )}
      {isRequesting ? "Mendeteksi lokasi..." : "Gunakan lokasi saya"}
    </button>
  );

  const statusLine = (() => {
    if (error) return <span className="text-red-600">{error}</span>;

    if (source === "gps" && cityText) {
      return (
        <span className="text-ink-3">
          Lokasi perangkat aktif · sekitar {cityText}
          {provinceName ? `, ${provinceName}` : ""}
        </span>
      );
    }

    if (source === "manual" && city) {
      return (
        <span className="text-ink-3">
          Menampilkan lowongan di {cityLabel(city)}
        </span>
      );
    }

    return (
      <span className="text-ink-3">
        Izinkan akses lokasi untuk hasil terdekat, atau pilih kota manual.
      </span>
    );
  })();

  if (variant === "compact") {
    return (
      <div className={className}>
        <span className="block text-xs font-semibold tracking-wide text-ink-2 uppercase">
          Location
        </span>

        <div className="mt-2 space-y-2">
          <CityCombobox
            value={cityCode}
            onSelect={(selected) => setManualCity(selected.code)}
            placeholder="All locations"
            className="w-full"
          />

          <div className="flex items-center gap-2">
            {gpsButton}
            {cityCode && (
              <button
                type="button"
                onClick={clearLocation}
                title="Hapus lokasi"
                aria-label="Hapus lokasi"
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-line px-2.5 text-ink-2 transition hover:border-red-300 hover:text-red-600"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {!hideHint && (
          <p className="mt-2 text-[11px] leading-relaxed" aria-live="polite">
            {statusLine}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border border-line bg-sheet p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-ink">
            {cityText
              ? `Sekitar ${cityText}`
              : "Temukan lowongan di sekitar kamu"}
          </p>
          <p className="mt-0.5 text-xs text-ink-3" aria-live="polite">
            {statusLine}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="sm:flex-1">
          <CityCombobox
            value={cityCode}
            onSelect={(selected) => setManualCity(selected.code)}
            placeholder="Pilih kota"
            className="w-full"
          />
        </div>
        {gpsButton}
        {cityCode && (
          <button
            type="button"
            onClick={clearLocation}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-ink-2 transition hover:border-red-300 hover:text-red-600"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
