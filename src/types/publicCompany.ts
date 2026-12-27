// [FE] src/types/publicCompany.ts
import type { PaginationMeta } from "./publicJob";

export interface PublicCompanyRating {
  average: number | null;
  reviewCount: number;
}

export interface PublicCompanyCard {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  industry: string | null;
  city: string | null;
  website: string | null;
  descriptionExcerpt: string | null;
  activeJobCount: number;
  rating: PublicCompanyRating;
}

export interface PublicCompanyDetail {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  industry: string | null;
  city: string | null;
  website: string | null;
  email: string;
  phone: string;
  latitude: number | null;
  longitude: number | null;
  activeJobCount: number;
  rating: PublicCompanyRating & {
    culture: number | null;
    workLife: number | null;
    facilities: number | null;
    career: number | null;
  };
}

export type PublicCompanySort = "name" | "newest" | "jobs" | "rating";

export const COMPANY_SORT_OPTIONS: {
  value: PublicCompanySort;
  label: string;
}[] = [
  { value: "name", label: "Nama A–Z" },
  { value: "newest", label: "Terbaru" },
  { value: "jobs", label: "Lowongan terbanyak" },
  { value: "rating", label: "Rating tertinggi" },
];

export interface PublicCompanyQuery {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  sort?: PublicCompanySort;
}

export interface PublicCompaniesResponse {
  success: boolean;
  message: string;
  data: PublicCompanyCard[];
  meta: PaginationMeta;
}

export interface PublicCompanyDetailResponse {
  success: boolean;
  message: string;
  data: PublicCompanyDetail;
}
