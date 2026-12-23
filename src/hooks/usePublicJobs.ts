// [FE] src/hooks/usePublicJobs.ts
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import type {
  JobStatsResponse,
  PublicJobDetailResponse,
  PublicJobQuery,
  PublicJobsResponse,
} from "@/types/publicJob";

/** Buang parameter kosong supaya URL request tetap bersih. */
const normalizeQuery = (query: PublicJobQuery) =>
  Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

export const publicJobsKey = (query: PublicJobQuery) =>
  ["public-jobs", normalizeQuery(query)] as const;

export const usePublicJobs = (query: PublicJobQuery) =>
  useQuery<PublicJobsResponse>({
    queryKey: publicJobsKey(query),
    queryFn: async () => {
      const response = await axiosInstance.get<PublicJobsResponse>("/jobs", {
        params: normalizeQuery(query),
      });

      return response.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const usePublicJobDetail = (id?: string) =>
  useQuery<PublicJobDetailResponse>({
    queryKey: ["public-job", id],
    queryFn: async () => {
      const response = await axiosInstance.get<PublicJobDetailResponse>(
        `/jobs/${id}`,
      );

      return response.data;
    },
    enabled: Boolean(id),
    staleTime: 30_000,
  });

export const usePublicJobStats = () =>
  useQuery<JobStatsResponse>({
    queryKey: ["public-job-stats"],
    queryFn: async () => {
      const response =
        await axiosInstance.get<JobStatsResponse>("/jobs/stats");

      return response.data;
    },
    staleTime: 60_000,
  });
