import type { EmploymentType, Job, WorkMode } from "../types/landing";
import { DEFAULT_RADIUS_KM, haversineKm, type Coordinates } from "./geo";

export { EMPLOYMENT_TYPES, WORK_MODES } from "../constants/jobAttributes";

export const MAX_NEARBY_JOBS = 10;

export type PostedWithin = "" | "24h" | "7d" | "30d" | "custom";

export interface JobListingFilters {
  keyword: string;
  categoryId: string;
  /** Slug perusahaan, dipakai saat halaman perusahaan menautkan lowongannya. */
  company: string;
  employmentType: EmploymentType | "";
  workMode: WorkMode | "";
  postedWithin: PostedWithin;
  /** Tanggal mulai (YYYY-MM-DD), hanya dipakai saat postedWithin = "custom". */
  postedFrom: string;
  /** Tanggal akhir (YYYY-MM-DD), hanya dipakai saat postedWithin = "custom". */
  postedTo: string;
  /** Batas radius dalam km; 0 berarti tanpa batas. */
  radiusKm: number;
}

/**
 * Filter lokasi aktif, berasal dari pilihan GPS atau kota manual.
 * - `nearby`: urutkan/filter berdasarkan koordinat + radius.
 * - `city`: cocokkan nama kota/kabupaten lowongan.
 *
 * Kontrak endpoint yang dipakai halaman ini:
 * GET /jobs?keyword=&category=&company=&city=&latitude=&longitude=&radiusKm=
 *          &employmentType=&workMode=&postedWithin=&postedFrom=&postedTo=
 *          &sort=distance|newest|oldest&page=&limit=
 * Jarak (`distanceKm`) dihitung backend untuk semua lowongan berkoordinat,
 * termasuk yang remote, sehingga UI tidak perlu menghitung ulang.
 */
export interface JobLocationFilter {
  mode: "nearby" | "city";
  coords: Coordinates | null;
  cityName: string;
  radiusKm: number;
}

export type JobSortOption = "newest" | "oldest" | "distance";

export const POSTED_WITHIN_OPTIONS: { value: PostedWithin; label: string }[] = [
  { value: "", label: "Any time" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "custom", label: "Custom range" },
];

export const DEFAULT_JOB_LISTING_FILTERS: JobListingFilters = {
  keyword: "",
  categoryId: "",
  company: "",
  employmentType: "",
  workMode: "",
  postedWithin: "",
  postedFrom: "",
  postedTo: "",
  radiusKm: DEFAULT_RADIUS_KM,
};

/** Jarak lowongan ke koordinat tertentu, atau null bila lowongan tanpa koordinat. */
export function jobDistanceKm(
  job: Job,
  coords: Coordinates | null | undefined,
): number | null {
  if (!coords) return null;
  if (typeof job.latitude !== "number" || typeof job.longitude !== "number") {
    return null;
  }

  return haversineKm(coords, {
    latitude: job.latitude,
    longitude: job.longitude,
  });
}

/**
 * Membaca input <input type="date"> (YYYY-MM-DD) sebagai timestamp lokal.
 * endOfDay = true dipakai untuk batas akhir agar tanggal tersebut ikut masuk.
 */
export function parseDateFilter(value: string, endOfDay = false): number | null {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, year, month, day] = match.map(Number);
  const date = endOfDay
    ? new Date(year, month - 1, day, 23, 59, 59, 999)
    : new Date(year, month - 1, day, 0, 0, 0, 0);

  return Number.isNaN(date.getTime()) ? null : date.getTime();
}

const DATE_LABEL_FORMATTER = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatDateFilter(value: string): string {
  const timestamp = parseDateFilter(value);
  if (timestamp === null) return "";

  return DATE_LABEL_FORMATTER.format(timestamp);
}

export function formatPostedRangeLabel(from: string, to: string): string {
  const start = formatDateFilter(from);
  const end = formatDateFilter(to);

  if (start && end) return `${start} – ${end}`;
  if (start) return `From ${start}`;
  if (end) return `Until ${end}`;

  return "";
}
