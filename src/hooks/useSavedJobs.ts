// [FE] src/hooks/useSavedJobs.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { useAuthStore } from "@/stores/authStore";
import type {
  SavedJobIdsResponse,
  SavedJobsQuery,
  SavedJobsResponse,
} from "@/types/publicJob";

const SAVED_JOBS_KEY = ["saved-jobs"] as const;

export const useSavedJobs = ({
  page = 1,
  limit = 8,
  keyword = "",
  status = "all",
  sort = "saved_desc",
}: SavedJobsQuery) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const role = useAuthStore((state) => state.user?.role);

  return useQuery<SavedJobsResponse>({
    queryKey: [...SAVED_JOBS_KEY, page, limit, keyword, status, sort],
    queryFn: async () => {
      const response = await axiosInstance.get<SavedJobsResponse>(
        "/me/saved-jobs",
        {
          params: {
            page,
            limit,
            ...(keyword ? { keyword } : {}),
            ...(status !== "all" ? { status } : {}),
            ...(sort !== "saved_desc" ? { sort } : {}),
          },
        },
      );

      return response.data;
    },
    enabled: isInitialized && isAuthenticated && role === "USER",
    staleTime: 15_000,
  });
};

/**
 * Set id lowongan yang sudah disimpan, dipakai tombol simpan.
 * Memakai endpoint khusus id agar tidak terpotong batas pagination.
 */
export const useSavedJobIds = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const role = useAuthStore((state) => state.user?.role);

  const query = useQuery<string[]>({
    queryKey: [...SAVED_JOBS_KEY, "ids"],
    queryFn: async () => {
      const response = await axiosInstance.get<SavedJobIdsResponse>(
        "/me/saved-jobs/ids",
      );

      return response.data.data;
    },
    enabled: isInitialized && isAuthenticated && role === "USER",
    staleTime: 15_000,
  });

  const ids = new Set(query.data ?? []);

  return { ...query, ids };
};

type ToggleSavedJobPayload = { jobId: string; saved: boolean };

export const useToggleSavedJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ jobId, saved }: ToggleSavedJobPayload) => {
      if (saved) {
        await axiosInstance.post(`/jobs/${jobId}/save`);
        return;
      }

      await axiosInstance.delete(`/jobs/${jobId}/save`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SAVED_JOBS_KEY });
    },
  });
};
