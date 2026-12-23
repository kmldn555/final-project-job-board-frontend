// [FE] src/types/publicJob.ts
export type PaginationMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export interface PublicCompanySummary {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  industry: string | null;
  city: string | null;
  description: string | null;
}

export interface PublicJob {
  id: string;
  title: string;
  category: string;
  city: string;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  tags: string[];
  bannerUrl: string | null;
  description: string;
  deadline: string;
  createdAt: string;
  employmentType: string;
  workMode: string;
  isFeatured: boolean;
  isOpen: boolean;
  company: PublicCompanySummary;
  distanceKm: number | null;
}

export interface PublicJobDetail extends PublicJob {
  relatedJobs: PublicJob[];
}

export interface SavedPublicJob extends PublicJob {
  savedAt: string;
  isOpen: boolean;
}

export type PublicJobSort = "newest" | "oldest" | "distance";

export const SAVED_JOB_SORTS = [
  "saved_desc",
  "saved_asc",
  "deadline_asc",
  "newest",
] as const;

export type SavedJobSort = (typeof SAVED_JOB_SORTS)[number];

export const SAVED_JOB_STATUSES = ["all", "open", "closed"] as const;

export type SavedJobStatus = (typeof SAVED_JOB_STATUSES)[number];

export interface SavedJobsQuery {
  page?: number;
  limit?: number;
  keyword?: string;
  status?: SavedJobStatus;
  sort?: SavedJobSort;
}

export interface PublicJobQuery {
  page?: number;
  limit?: number;
  keyword?: string;
  category?: string;
  company?: string;
  city?: string;
  employmentType?: string;
  workMode?: string;
  postedWithin?: string;
  postedFrom?: string;
  postedTo?: string;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  sort?: PublicJobSort;
}

export interface PublicJobsResponse {
  success: boolean;
  message: string;
  data: PublicJob[];
  meta: PaginationMeta;
}

export interface PublicJobDetailResponse {
  success: boolean;
  message: string;
  data: PublicJobDetail;
}

export interface SavedJobsResponse {
  success: boolean;
  message: string;
  data: SavedPublicJob[];
  meta: PaginationMeta;
}

export interface SavedJobIdsResponse {
  success: boolean;
  message: string;
  data: string[];
}

export interface JobStatsResponse {
  success: boolean;
  message: string;
  data: {
    totalJobs: number;
    /** Perusahaan unik yang punya minimal satu lowongan aktif. */
    totalCompanies: number;
    totalCities: number;
    categories: { id: string; count: number }[];
  };
}
