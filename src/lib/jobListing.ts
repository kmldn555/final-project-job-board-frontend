import type {
  EmploymentType,
  Job,
  JobCategory,
  WorkMode,
} from "../types/landing";
import { DEFAULT_RADIUS_KM, haversineKm, type Coordinates } from "./geo";

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
];

export const WORK_MODES: WorkMode[] = ["On-site", "Hybrid", "Remote"];

export type PostedWithin = "" | "24h" | "7d" | "30d" | "custom";

export interface JobListingFilters {
  keyword: string;
  categoryId: string;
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
 * Kontrak API lowongan yang dituju (saat endpoint backend tersedia):
 * GET /jobs?keyword=&category=&city=&latitude=&longitude=&radiusKm=&postedWithin=&sort=distance|newest|oldest&page=&limit=
 * Response sebaiknya menyertakan `distanceKm` agar UI tidak perlu menghitung ulang.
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
  employmentType: "",
  workMode: "",
  postedWithin: "",
  postedFrom: "",
  postedTo: "",
  radiusKm: DEFAULT_RADIUS_KM,
};

const SALARY_NUMBER_PATTERN = /\d+(?:[.,]\d+)*/g;

/**
 * Mengubah-format gaya gaji mock ("Rp 18-28 juta", "Rp 8.000.000", dll)
 * menjadi angka rupiah. Nilai tengah dipakai untuk rentang gaji agar
 * pengurutan tidak bergantung pada teks.
 */
export function parseSalaryToRupiah(salary: string): number {
  const normalized = salary.toLowerCase();
  const multiplier =
    normalized.includes("billion") || normalized.includes("miliar")
      ? 1_000_000_000
      : normalized.includes("million") || normalized.includes("juta")
        ? 1_000_000
        : normalized.includes("thousand") || normalized.includes("ribu")
          ? 1_000
          : 1;

  const matches = salary.match(SALARY_NUMBER_PATTERN);
  if (!matches || matches.length === 0) return 0;

  const amounts = matches
    .map((value) => Number(value.replace(/\./g, "").replace(",", ".")))
    .filter((value) => Number.isFinite(value) && value >= 0);

  if (amounts.length === 0) return 0;

  const minimum = Math.min(...amounts);
  const maximum = Math.max(...amounts);

  return ((minimum + maximum) / 2) * multiplier;
}

const RELATIVE_TIME_PATTERN =
  /(\d+)\s*(minute|hour|day|week|month|year|menit|jam|hari|minggu|bulan|tahun)/i;

const HOURS_PER_UNIT: Record<string, number> = {
  minute: 1 / 60,
  hour: 1,
  day: 24,
  week: 24 * 7,
  month: 24 * 30,
  year: 24 * 365,
  menit: 1 / 60,
  jam: 1,
  hari: 24,
  minggu: 24 * 7,
  bulan: 24 * 30,
  tahun: 24 * 365,
};

export function parsePostedAtToHours(postedAt: string): number {
  const normalized = postedAt.trim().toLowerCase();
  const relative = normalized.match(RELATIVE_TIME_PATTERN);

  if (relative) {
    const amount = Number(relative[1]);
    const unit = relative[2];

    return amount * (HOURS_PER_UNIT[unit] ?? 0);
  }

  if (
    normalized.includes("just now") ||
    normalized.includes("today") ||
    normalized.includes("baru saja") ||
    normalized.includes("hari ini")
  ) {
    return 0;
  }

  const timestamp = Date.parse(postedAt);
  if (Number.isNaN(timestamp)) return Number.POSITIVE_INFINITY;

  return Math.max(0, (Date.now() - timestamp) / 3_600_000);
}

const MS_PER_HOUR = 3_600_000;

/**
 * Mengubah teks postedAt (relatif maupun absolut) menjadi timestamp absolut.
 * Nilai yang tidak bisa dibaca mengembalikan -Infinity agar tidak lolos
 * filter tanggal.
 */
export function postedAtToTimestamp(postedAt: string): number {
  const hours = parsePostedAtToHours(postedAt);
  if (!Number.isFinite(hours)) return Number.NEGATIVE_INFINITY;

  return Date.now() - hours * MS_PER_HOUR;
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

export function formatPostedRangeLabel(
  from: string,
  to: string,
): string {
  const start = formatDateFilter(from);
  const end = formatDateFilter(to);

  if (start && end) return `${start} – ${end}`;
  if (start) return `From ${start}`;
  if (end) return `Until ${end}`;

  return "";
}

export function isRemoteJob(job: Job): boolean {
  return job.workMode === "Remote" || job.location.toLowerCase() === "remote";
}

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

const normalizePlace = (value: string) => value.trim().toLocaleLowerCase("id");

export function filterAndSortJobs(
  jobs: Job[],
  filters: JobListingFilters,
  sort: JobSortOption,
  categories: JobCategory[],
  location: JobLocationFilter | null = null,
): Job[] {
  const keyword = filters.keyword.trim().toLocaleLowerCase("en");
  const categoryNames = new Map(
    categories.map((category) => [
      category.id,
      category.name.toLocaleLowerCase("en"),
    ]),
  );

  const useRadius =
    location?.mode === "nearby" &&
    Boolean(location.coords) &&
    location.radiusKm > 0;

  const matches = jobs
    .map((job, index) => {
      const distanceKm =
        location?.coords ? jobDistanceKm(job, location.coords) : null;

      return { job, index, distanceKm };
    })
    .filter(({ job, distanceKm }) => {
      if (filters.categoryId && job.categoryId !== filters.categoryId) {
        return false;
      }

      if (location?.mode === "nearby" && location.coords) {
        // Lowongan remote tidak terikat lokasi fisik, jadi selalu ditampilkan.
        if (useRadius && distanceKm !== null && distanceKm > location.radiusKm) {
          return false;
        }
      } else if (location?.cityName) {
        const city = normalizePlace(job.city ?? "");
        const label = normalizePlace(job.location);
        const wanted = normalizePlace(location.cityName);

        if (city !== wanted && !label.includes(wanted)) return false;
      }

      if (
        filters.employmentType &&
        job.employmentType !== filters.employmentType
      ) {
        return false;
      }
      if (filters.workMode && job.workMode !== filters.workMode) {
        return false;
      }
      if (filters.postedWithin === "custom") {
        const from = parseDateFilter(filters.postedFrom);
        const to = parseDateFilter(filters.postedTo, true);

        if (from !== null || to !== null) {
          const posted = postedAtToTimestamp(job.postedAt);
          if (from !== null && posted < from) return false;
          if (to !== null && posted > to) return false;
        }
      } else if (filters.postedWithin) {
        const hoursLimit =
          filters.postedWithin === "24h"
            ? 24
            : filters.postedWithin === "7d"
              ? 24 * 7
              : 24 * 30;

        if (parsePostedAtToHours(job.postedAt) > hoursLimit) return false;
      }
      if (!keyword) return true;

      const searchable = [
        job.title,
        job.company,
        job.location,
        job.city ?? "",
        job.province ?? "",
        categoryNames.get(job.categoryId) ?? job.categoryId,
      ]
        .join(" ")
        .toLocaleLowerCase("en");

      return searchable.includes(keyword);
    });

  matches.sort((a, b) => {
    if (sort === "distance") {
      const distanceA = a.distanceKm ?? Number.POSITIVE_INFINITY;
      const distanceB = b.distanceKm ?? Number.POSITIVE_INFINITY;

      return distanceA - distanceB || a.index - b.index;
    }

    const difference =
      parsePostedAtToHours(a.job.postedAt) -
      parsePostedAtToHours(b.job.postedAt);

    return (sort === "oldest" ? -difference : difference) || a.index - b.index;
  });

  return matches.map(({ job }) => job);
}
