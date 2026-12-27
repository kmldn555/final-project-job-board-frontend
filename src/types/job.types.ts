// [FE] src/types/job.types.ts
import {
  JOB_CATEGORY_IDS as SHARED_JOB_CATEGORY_IDS,
  type JobCategoryId,
} from "../constants/jobAttributes";

// Kategori memakai id bersama yang sama dengan master backend
// (src/constants/jobAttributes.ts). Label hanya untuk tampilan.
const CATEGORY_LABELS: Record<JobCategoryId, string> = {
  technology: "Technology",
  marketing: "Marketing",
  design: "Design",
  sales: "Sales",
  finance: "Finance",
  education: "Education",
  healthcare: "Healthcare",
  "customer-service": "Customer Service",
};

export const JOB_CATEGORIES: ReadonlyArray<{
  id: JobCategoryId;
  label: string;
}> = SHARED_JOB_CATEGORY_IDS.map((id) => ({
  id,
  label: CATEGORY_LABELS[id],
}));

export const JOB_CATEGORY_IDS = [...SHARED_JOB_CATEGORY_IDS] as [
  string,
  ...string[],
];

export function jobCategoryLabel(id: string): string {
  return (
    JOB_CATEGORIES.find((category) => category.id === id)?.label ?? id
  );
}

export interface JobPosting {
  id: string;
  companyId: string;
  jobTitle: string;
  description: string;
  bannerUrl?: string | null;
  category: string;
  province?: string | null;
  city: string;
  latitude?: number | null;
  longitude?: number | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  tags: string[];
  deadline: string;
  employmentType: string;
  workMode: string;
  isFeatured: boolean;
  isPublished: boolean;
  hasPreSelectionTest: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  _count: { applications: number };
}

export interface JobListParams {
  page: number;
  limit: number;
  search: string;
  category: string;
  sortBy: "createdAt" | "deadline" | "jobTitle";
  sortOrder: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: { page: number; limit: number; totalItems: number; totalPages: number };
}