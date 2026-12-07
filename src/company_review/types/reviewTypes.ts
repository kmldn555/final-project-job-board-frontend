export interface Company {
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  city: string | null;
  phone: string | null;
  website: string | null;
}

export interface RatingDistribution {
  range: "4-5" | "3-4" | "2-3" | "1-2";
  count: number;
  percentage: number;
}

export interface CompanyReviewSummary {
  totalReviews: number;
  overallRating: number;
  avgRatingCulture: number;
  avgRatingWorkLife: number;
  avgRatingFacilities: number;
  avgRatingCareer: number;
  ratingDistribution: RatingDistribution[];
}

export interface CompanyReview {
  id: string;
  jobTitle: string;
  salaryMin: number;
  salaryMax: number;
  ratingCulture: number;
  ratingWorkLife: number;
  ratingFacilities: number;
  ratingCareer: number;
  reviewForCompany: string | null;
  adviceForManagement: string | null;
  createdAt: string;
  overallRating: number;
}

export interface CompanyReviewPagination {
  page: number;
  take: number;
  totalItems: number;
  totalPages: number;
}

export interface GetCompanyReviewsResponse {
  company: Company;
  summary: CompanyReviewSummary;
  positions: string[];
  reviews: CompanyReview[];
  pagination: CompanyReviewPagination;
}

export interface GetCompanyReviewsParams {
  page?: number;
  take?: number;
  search?: string;
  position?: string;
  rating?: "4-5" | "3-4" | "2-3" | "1-2";
  sortOrder?: "asc" | "desc";
}
