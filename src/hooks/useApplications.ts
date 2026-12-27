import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { useAuthStore } from "@/stores/authStore";
import type {
  ApplyJobResponse,
  MyApplicationDetailResponse,
  MyApplicationForJobResponse,
  MyApplicationSort,
  MyApplicationStatus,
  MyApplicationsResponse,
} from "@/types/application";

const APPLICATIONS_KEY = ["my-applications"] as const;
const APPLICATION_DETAIL_KEY = ["my-application"] as const;
const APPLICATION_FOR_JOB_KEY = ["my-application-for-job"] as const;

type UseAuthEnabledOptions = { enabled?: boolean };

const useCandidateEnabled = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const role = useAuthStore((state) => state.user?.role);
  const isEmailVerified = useAuthStore(
    (state) => state.user?.isEmailVerified ?? false,
  );

  // Endpoint /me untuk kandidat hanya dibuka setelah email terverifikasi;
  // lewati request agar halaman tidak menerima 403 EMAIL_NOT_VERIFIED.
  return (
    enabled &&
    isInitialized &&
    isAuthenticated &&
    role === "USER" &&
    isEmailVerified
  );
};

export const useMyApplications = ({
  page = 1,
  limit = 8,
  status = "all",
  sort = "newest",
}: {
  page?: number;
  limit?: number;
  status?: "all" | MyApplicationStatus;
  sort?: MyApplicationSort;
}) => {
  const enabled = useCandidateEnabled();

  return useQuery<MyApplicationsResponse>({
    queryKey: [...APPLICATIONS_KEY, page, limit, status, sort],
    queryFn: async () => {
      const response = await axiosInstance.get<MyApplicationsResponse>(
        "/me/applications",
        {
          params: {
            page,
            limit,
            ...(status !== "all" ? { status } : {}),
            ...(sort !== "newest" ? { sort } : {}),
          },
        },
      );

      return response.data;
    },
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });
};

export const useMyApplicationDetail = (applicationId?: string) => {
  const enabled = useCandidateEnabled(Boolean(applicationId));

  return useQuery<MyApplicationDetailResponse>({
    queryKey: [...APPLICATION_DETAIL_KEY, applicationId],
    queryFn: async () => {
      const response = await axiosInstance.get<MyApplicationDetailResponse>(
        `/me/applications/${applicationId}`,
      );

      return response.data;
    },
    enabled,
    staleTime: 10_000,
  });
};

export const useMyApplicationForJob = (
  jobId?: string,
  options: UseAuthEnabledOptions = {},
) => {
  // Endpoint lamaran per lowongan dijaga untuk email terverifikasi; lewati
  // pemanggilan saat belum terverifikasi supaya halaman detail lowongan tetap
  // bisa dilihat tanpa request 403.
  const enabled = useCandidateEnabled(
    Boolean(jobId) && (options.enabled ?? true),
  );

  return useQuery<MyApplicationForJobResponse>({
    queryKey: [...APPLICATION_FOR_JOB_KEY, jobId],
    queryFn: async () => {
      const response = await axiosInstance.get<MyApplicationForJobResponse>(
        `/me/applications/job/${jobId}`,
      );

      return response.data;
    },
    enabled,
    staleTime: 15_000,
  });
};

export const useApplyJob = (jobId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    ApplyJobResponse,
    Error,
    { cv: File; expectedSalary: number }
  >({
    mutationFn: async ({ cv, expectedSalary }) => {
      const formData = new FormData();
      formData.append("cv", cv);
      formData.append("expectedSalary", String(expectedSalary));

      const response = await axiosInstance.post<ApplyJobResponse>(
        `/jobs/${jobId}/apply`,
        formData,
      );

      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: APPLICATIONS_KEY });
      void queryClient.invalidateQueries({ queryKey: APPLICATION_DETAIL_KEY });
      void queryClient.invalidateQueries({
        queryKey: [...APPLICATION_FOR_JOB_KEY, jobId],
      });
    },
  });
};

export const useWithdrawApplication = (applicationId?: string) => {
  const queryClient = useQueryClient();

  return useMutation<MyApplicationDetailResponse, Error, string>({
    mutationFn: async (id) => {
      const response = await axiosInstance.patch<MyApplicationDetailResponse>(
        `/me/applications/${id}/withdraw`,
      );

      return response.data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: APPLICATIONS_KEY });
      void queryClient.invalidateQueries({
        queryKey: [...APPLICATION_DETAIL_KEY, applicationId],
      });
      if (applicationId) {
        queryClient.setQueryData([...APPLICATION_DETAIL_KEY, applicationId], data);
      }
    },
  });
};
