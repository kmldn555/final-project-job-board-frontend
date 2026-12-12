import {
  cityByCode,
  indonesiaCities,
  type IndonesiaCity,
} from "../data/indonesiaRegions";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Jarak great-circle antara dua koordinat dalam kilometer. */
export function haversineKm(a: Coordinates, b: Coordinates): number {
  const latDelta = toRadians(b.latitude - a.latitude);
  const lonDelta = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const h =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(lonDelta / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Radius default untuk pencarian "di sekitar saya". */
export const DEFAULT_RADIUS_KM = 25;

/** 0 berarti tanpa batas radius. */
export const RADIUS_OPTIONS: { value: number; label: string }[] = [
  { value: 10, label: "10 km" },
  { value: DEFAULT_RADIUS_KM, label: "25 km" },
  { value: 50, label: "50 km" },
  { value: 100, label: "100 km" },
  { value: 0, label: "Tanpa batas" },
];

export function formatDistanceKm(km: number): string {
  if (!Number.isFinite(km) || km < 0) return "";
  if (km < 1) return `±${Math.max(50, Math.round((km * 1000) / 50) * 50)} m`;
  if (km < 10) return `±${km.toFixed(1).replace(".", ",")} km`;

  return `±${Math.round(km)} km`;
}

export function cityCenter(city: IndonesiaCity): Coordinates {
  return { latitude: city.latitude, longitude: city.longitude };
}

/** Kota dengan titik pusat terdekat dari koordinat tertentu. */
export function findNearestCity(coords: Coordinates): IndonesiaCity {
  let nearest = indonesiaCities[0];
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const city of indonesiaCities) {
    const distance = haversineKm(coords, cityCenter(city));

    if (distance < nearestDistance) {
      nearest = city;
      nearestDistance = distance;
    }
  }

  return nearest;
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/\./g, " ")
    .replace(
      /^(kota administrasi|kabupaten administrasi|kabupaten|kota|kab|adm)\s+/i,
      "",
    )
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function findCityByCode(code: string | null | undefined) {
  if (!code) return undefined;
  return cityByCode.get(code);
}

/** Cari kota dari nama resmi maupun nama pendek (tidak peka huruf besar/kecil). */
export function findCityByName(
  name: string | null | undefined,
): IndonesiaCity | undefined {
  const needle = normalize(name ?? "");
  if (!needle) return undefined;

  const exact = indonesiaCities.find(
    (city) =>
      normalize(city.shortName) === needle || normalize(city.name) === needle,
  );
  if (exact) return exact;

  return indonesiaCities.find(
    (city) =>
      normalize(city.shortName).startsWith(needle) ||
      normalize(city.name).startsWith(needle),
  );
}

export function cityLabel(city: IndonesiaCity): string {
  return `${cityDisplayName(city)}, ${city.province}`;
}

/** Nama kota untuk UI: "Bandung" atau "Kab. Bandung". */
export function cityDisplayName(city: IndonesiaCity): string {
  return city.type === "kota" ? city.shortName : `Kab. ${city.shortName}`;
}

/** Kode kota populer untuk ditampilkan sebelum pengguna mengetik. */
export const POPULAR_CITY_CODES = [
  "31.74", // Jakarta Selatan
  "31.71", // Jakarta Pusat
  "32.73", // Bandung
  "32.71", // Bogor
  "32.76", // Depok
  "32.75", // Bekasi
  "36.74", // Tangerang Selatan
  "35.78", // Surabaya
  "33.74", // Semarang
  "34.71", // Yogyakarta
  "51.71", // Denpasar
  "12.71", // Medan
  "16.71", // Palembang
  "21.71", // Batam
  "73.71", // Makassar
  "64.71", // Balikpapan
];

export const popularCities: IndonesiaCity[] = POPULAR_CITY_CODES.map(
  (code) => cityByCode.get(code),
).filter((city): city is IndonesiaCity => Boolean(city));

/** Pencarian kota offline, diurutkan berdasarkan relevansi. */
export function searchCities(query: string, limit = 40): IndonesiaCity[] {
  const needle = normalize(query);
  if (!needle) return popularCities;

  const scored: { city: IndonesiaCity; score: number }[] = [];

  for (const city of indonesiaCities) {
    const shortName = normalize(city.shortName);
    const fullName = normalize(city.name);
    const province = normalize(city.province);

    let score = 0;
    if (shortName === needle) score = 100;
    else if (shortName.startsWith(needle)) score = 80;
    else if (fullName.startsWith(needle)) score = 70;
    else if (shortName.includes(needle)) score = 60;
    else if (fullName.includes(needle)) score = 50;
    else if (province.startsWith(needle)) score = 30;
    else if (province.includes(needle)) score = 20;

    if (score > 0) scored.push({ city, score });
  }

  return scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.city.shortName.localeCompare(b.city.shortName, "id"),
    )
    .slice(0, limit)
    .map((entry) => entry.city);
}
