// [FE] src/hooks/useAnalytics.ts
import { useQuery } from "@tanstack/react-query";
import type { WebsiteAnalyticsResponse } from "@/types/analytics.types";
import { axiosInstance } from "@/lib/axios";

export const useAnalyticsQuery = () =>
  useQuery<WebsiteAnalyticsResponse>({
    queryKey: ["admin-website-analytics"],
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: WebsiteAnalyticsResponse }>(
        "/admin/analytics"
      );
      return data.data;
    },
  });