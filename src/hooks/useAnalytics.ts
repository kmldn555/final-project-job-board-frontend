import { useQuery } from "@tanstack/react-query";
import type { WebsiteAnalyticsResponse } from "@/types/analytics.types";
import { axiosInstance } from "@/lib/axios";

export type AnalyticsScope = "admin" | "developer";

export const useAnalyticsQuery = (scope: AnalyticsScope = "admin") =>
  useQuery<WebsiteAnalyticsResponse>({
    queryKey: ["website-analytics", scope],
    queryFn: async () => {
      const endpoint = scope === "developer" ? "/developer/analytics" : "/admin/analytics";
      const { data } = await axiosInstance.get<{ data: WebsiteAnalyticsResponse }>(endpoint);
      return data.data;
    },
  });
