export const JOB_CATEGORIES = [
  "Teknologi Informasi",
  "Desain & Kreatif",
  "Pemasaran",
  "Data & Analitik",
  "Produk",
  "Keuangan",
  "Sumber Daya Manusia",
] as const;

export interface JobPosting {
  id: string;
  companyId: string;
  jobTitle: string;
  description: string;
  bannerUrl?: string | null;
  category: string;
  city: string;
  province?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  tags: string[];
  deadline: string;
  isPublished: boolean;
  hasPreSelectionTest: boolean;
  createdAt: string;
  updatedAt: string;
  _count: {
    applications: number;
  };
  preSelectionTest?: {
    id: string;
    passingScore: number;
  } | null;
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
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}