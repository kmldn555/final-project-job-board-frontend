// [FE] src/lib/jobViewModel.ts
import type { EmploymentType, Job, WorkMode } from "../types/landing";
import type { PublicJob } from "../types/publicJob";

const LOGO_CLASSES = [
  "bg-accent-soft text-ink",
  "bg-blue-50 text-ink",
  "bg-slate-100 text-ink-2",
  "bg-emerald-50 text-emerald-900",
  "bg-amber-50 text-amber-900",
  "bg-rose-50 text-rose-900",
];

const MILLION = 1_000_000;

const formatRupiahCompact = (value: number): string => {
  if (value >= MILLION) {
    const millions = value / MILLION;
    const rounded = Number.isInteger(millions) ? millions : millions.toFixed(1);

    return `${rounded} jt`;
  }

  return new Intl.NumberFormat("id-ID").format(value);
};

/** Rentang gaji ringkas untuk kartu lowongan. */
export const formatSalaryRange = (
  salaryMin: number | null,
  salaryMax: number | null,
): string => {
  if (salaryMin === null && salaryMax === null) {
    return "Gaji tidak ditampilkan";
  }

  if (salaryMin !== null && salaryMax !== null) {
    return `Rp ${formatRupiahCompact(salaryMin)} – ${formatRupiahCompact(salaryMax)}`;
  }

  const value = (salaryMin ?? salaryMax) as number;

  return `Rp ${formatRupiahCompact(value)}`;
};

export const formatLocationLabel = (
  city: string | null,
  province: string | null,
): string => {
  if (!city) return province ?? "Lokasi tidak disebutkan";
  if (!province) return city;

  return `${city}, ${province}`;
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

/** "2 days ago" tanpa kata "Posted" karena labelnya sudah ada di kartu. */
export const formatRelativePostedAt = (createdAt: string): string => {
  const timestamp = Date.parse(createdAt);

  if (Number.isNaN(timestamp)) return "baru saja";

  const difference = Math.max(0, Date.now() - timestamp);

  if (difference < HOUR) {
    const minutes = Math.max(1, Math.round(difference / MINUTE));

    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  if (difference < DAY) {
    const hours = Math.round(difference / HOUR);

    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  if (difference < MONTH) {
    const days = Math.round(difference / DAY);

    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  if (difference < YEAR) {
    const months = Math.round(difference / MONTH);

    return `${months} month${months === 1 ? "" : "s"} ago`;
  }

  const years = Math.round(difference / YEAR);

  return `${years} year${years === 1 ? "" : "s"} ago`;
};

export const companyInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter((word) => /[a-z0-9]/i.test(word))
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("") || "?";

const hashName = (name: string): number => {
  let hash = 0;

  for (const character of name) {
    hash = (hash * 31 + character.charCodeAt(0)) % 10_007;
  }

  return hash;
};

export const logoClassFor = (name: string): string =>
  LOGO_CLASSES[hashName(name) % LOGO_CLASSES.length];

const EMPLOYMENT_TYPES: EmploymentType[] = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
];

const WORK_MODES: WorkMode[] = ["On-site", "Hybrid", "Remote"];

const toEmploymentType = (value: string): EmploymentType =>
  EMPLOYMENT_TYPES.find((type) => type === value) ?? "Full-time";

const toWorkMode = (value: string): WorkMode =>
  WORK_MODES.find((mode) => mode === value) ?? "On-site";

/** Menyeragamkan data API publik ke bentuk yang dipakai kartu lowongan. */
export const toJobCardModel = (job: PublicJob): Job => ({
  id: job.id,
  title: job.title,
  company: job.company.name,
  location: formatLocationLabel(job.city, job.province),
  city: job.city,
  province: job.province ?? undefined,
  latitude: job.latitude,
  longitude: job.longitude,
  categoryId: job.category,
  employmentType: toEmploymentType(job.employmentType),
  workMode: toWorkMode(job.workMode),
  salary: formatSalaryRange(job.salaryMin, job.salaryMax),
  postedAt: formatRelativePostedAt(job.createdAt),
  logoText: companyInitials(job.company.name),
  logoClass: logoClassFor(job.company.name),
  isFeatured: job.isFeatured,
  description: job.description,
  responsibilities: [],
  qualifications: [],
  requirements: [],
  companyProfile: {
    description: job.company.description ?? "",
    industry: job.company.industry ?? "",
    size: "",
  },
});
