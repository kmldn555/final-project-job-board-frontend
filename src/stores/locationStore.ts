import { useEffect } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  cityCenter,
  findCityByCode,
  findCityByName,
  findNearestCity,
  type Coordinates,
} from "../lib/geo";

export type LocationSource = "gps" | "manual";
export type LocationStatus =
  | "idle"
  | "requesting"
  | "granted"
  | "denied"
  | "unavailable";

interface LocationState {
  /** Status izin/permintaan lokasi terakhir. */
  status: LocationStatus;
  /** Pesan error yang bisa ditampilkan ke pengguna. */
  error: string | null;
  /** Koordinat aktif: posisi perangkat (gps) atau pusat kota (manual). */
  coords: Coordinates | null;
  /** Kode BPS kota aktif. */
  cityCode: string | null;
  /** Nama pendek kota aktif, mis. "Jakarta Selatan". */
  cityName: string | null;
  /** Nama provinsi kota aktif. */
  provinceName: string | null;
  /** Asal koordinat aktif. */
  source: LocationSource | null;
  requestGps: () => Promise<void>;
  setManualCity: (code: string) => void;
  setManualCityByName: (name: string) => boolean;
  clearLocation: () => void;
}

const GEOLOCATION_TIMEOUT_MS = 12_000;

const initialState = {
  status: "idle" as LocationStatus,
  error: null,
  coords: null,
  cityCode: null,
  cityName: null,
  provinceName: null,
  source: null,
};

const gpsErrorMessage = (code: number): string => {
  if (code === 1) {
    return "Akses lokasi ditolak. Pilih kota secara manual untuk melihat lowongan di sekitarnya.";
  }
  if (code === 2) {
    return "Lokasi perangkat tidak tersedia. Pilih kota secara manual.";
  }
  if (code === 3) {
    return "Deteksi lokasi memakan waktu terlalu lama. Coba lagi atau pilih kota manual.";
  }

  return "Gagal mendeteksi lokasi. Pilih kota secara manual.";
};

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      ...initialState,

      requestGps: async () => {
        if (typeof navigator === "undefined" || !navigator.geolocation) {
          set({
            status: "unavailable",
            error:
              "Browser ini tidak mendukung deteksi lokasi. Pilih kota secara manual.",
          });
          return;
        }

        set({ status: "requesting", error: null });

        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const coords: Coordinates = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              };
              const city = findNearestCity(coords);

              set({
                status: "granted",
                error: null,
                coords,
                cityCode: city.code,
                cityName: city.shortName,
                provinceName: city.province,
                source: "gps",
              });
              resolve();
            },
            (error) => {
              set({
                status: error.code === 1 ? "denied" : "unavailable",
                error: gpsErrorMessage(error.code),
                coords: null,
                cityCode: null,
                cityName: null,
                provinceName: null,
                source: null,
              });
              resolve();
            },
            {
              enableHighAccuracy: false,
              timeout: GEOLOCATION_TIMEOUT_MS,
              maximumAge: 5 * 60 * 1000,
            },
          );
        });
      },

      setManualCity: (code) => {
        const city = findCityByCode(code);
        if (!city) return;

        set({
          status: "granted",
          error: null,
          coords: cityCenter(city),
          cityCode: city.code,
          cityName: city.shortName,
          provinceName: city.province,
          source: "manual",
        });
      },

      setManualCityByName: (name) => {
        const city = findCityByName(name);
        if (!city) return false;

        set({
          status: "granted",
          error: null,
          coords: cityCenter(city),
          cityCode: city.code,
          cityName: city.shortName,
          provinceName: city.province,
          source: "manual",
        });

        return true;
      },

      clearLocation: () => set({ ...initialState }),
    }),
    {
      name: "job-board-location",
      // Hanya pilihan kota manual yang disimpan. Koordinat perangkat (GPS)
      // tidak pernah dipersist agar tidak tersimpan permanen di browser.
      partialize: (state) =>
        state.source === "manual"
          ? {
              status: state.status,
              cityCode: state.cityCode,
              cityName: state.cityName,
              provinceName: state.provinceName,
              source: state.source,
            }
          : { ...initialState },
      merge: (persisted, current) => {
        const saved = persisted as Partial<LocationState> | undefined;
        const city = findCityByCode(saved?.cityCode);

        if (!city) return { ...current, ...initialState };

        return {
          ...current,
          status: "granted",
          error: null,
          coords: cityCenter(city),
          cityCode: city.code,
          cityName: city.shortName,
          provinceName: city.province,
          source: "manual",
        };
      },
    },
  ),
);

/**
 * Bila izin lokasi sudah pernah diberikan sebelumnya, ambil posisi tanpa
 * memunculkan prompt. Prompt hanya muncul saat pengguna menekan tombol.
 *
 * Penanda modul memastikan permintaan otomatis hanya terjadi sekali, sehingga
 * tombol "Reset" tidak langsung memicu deteksi ulang.
 */
let autoGpsAttempted = false;

export function useLocationBootstrap() {
  const coords = useLocationStore((state) => state.coords);
  const status = useLocationStore((state) => state.status);
  const requestGps = useLocationStore((state) => state.requestGps);

  useEffect(() => {
    if (autoGpsAttempted) return;
    if (coords || status === "requesting" || status === "denied") return;
    if (typeof navigator === "undefined" || !navigator.permissions?.query) {
      return;
    }

    let cancelled = false;
    let permissionStatus: PermissionStatus | null = null;

    const sync = () => {
      if (!cancelled && permissionStatus?.state === "granted") {
        autoGpsAttempted = true;
        void requestGps();
      }
    };

    navigator.permissions
      .query({ name: "geolocation" })
      .then((result) => {
        permissionStatus = result;
        permissionStatus.addEventListener("change", sync);
        sync();
      })
      .catch(() => {
        /* Browser tidak mendukung query permission; abaikan. */
      });

    return () => {
      cancelled = true;
      permissionStatus?.removeEventListener("change", sync);
    };
  }, [coords, status, requestGps]);
}
