// [FE] src/types/job.types.ts
export const JOB_CATEGORIES = [
  "Information Technology",
  "Design & Creative",
  "Marketing",
  "Data & Analytics",
  "Product",
  "Finance",
  "Human Resources",
] as const;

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