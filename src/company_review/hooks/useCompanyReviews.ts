import { useQuery } from "@tanstack/react-query";
import type { GetCompanyReviewsParams } from "../types/reviewTypes";
import { getCompanyReviews } from "../API/companyReviewAPI";


export const useCompanyReviews = (
  slug: string,
  params?: GetCompanyReviewsParams,
) => {
  return useQuery({
    queryKey: ["company-reviews", slug, params],
    queryFn: () => getCompanyReviews(slug, params),
    enabled: Boolean(slug),
  });
};