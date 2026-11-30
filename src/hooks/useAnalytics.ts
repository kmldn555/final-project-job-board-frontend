
import { useQuery } from "@tanstack/react-query";
import type { WebsiteAnalyticsResponse } from "@/types/analytics.types";
import { mockAnalyticsData } from "@/data/mockAnalytics";
import { axiosInstance } from "@/lib/axios";

const USE_MOCK = true;

export const useAnalyticsQuery = () =>
    useQuery<WebsiteAnalyticsResponse>({
        queryKey: ["admin-website-analytics"],
        queryFn: async () => {
            if (USE_MOCK) {
                return mockAnalyticsData;
            }

            const { data } = await axiosInstance.get<{
                data: WebsiteAnalyticsResponse;
            }>("/admin/analytics");

            return data.data;
        },
    });