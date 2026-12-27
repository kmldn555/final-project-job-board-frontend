// [FE] src/constants/jobAttributes.ts
// Nilai atribut lowongan ini harus selaras dengan master backend di
// `src/constants/jobAttributes.ts`. Kedua repo terpisah, jadi jaga daftar
// ini tetap sinkron saat menambah kategori/tipe/mode baru.
export const JOB_CATEGORY_IDS = [
  "technology",
  "marketing",
  "design",
  "sales",
  "finance",
  "education",
  "healthcare",
  "customer-service",
] as const;

export const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
] as const;

export const WORK_MODES = ["On-site", "Hybrid", "Remote"] as const;

export type JobCategoryId = (typeof JOB_CATEGORY_IDS)[number];
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export type WorkMode = (typeof WORK_MODES)[number];
