import { axiosInstance } from "../../lib/axios";
import type {
  GetCompanyReviewsParams,
  GetCompanyReviewsResponse,
} from "../types/reviewTypes";

export const getCompanyReviews = async (
  slug: string,
  params?: GetCompanyReviewsParams,
): Promise<GetCompanyReviewsResponse> => {
  const response = await axiosInstance.get<GetCompanyReviewsResponse>(
    `/api/companies/${slug}/reviews`,
    { params },
  );

  return response.data;
};
