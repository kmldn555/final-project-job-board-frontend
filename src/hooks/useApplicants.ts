// [FE] src/hooks/useApplicants.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/axios";
import type { JobPosting, PaginatedResponse } from "@/types/job.types";
import type {
  ApplicantListParams,
  ApplicationStatus,
  JobApplicationDetail,
  JobApplicationItem,
} from "@/types/applicant.types";

const getErrorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;

export const useAdminJobDetailQuery = (jobId: string) =>
  useQuery({
    queryKey: ["admin-job-detail", jobId],
    enabled: Boolean(jobId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: JobPosting }>(`/admin/jobs/${jobId}`);
      return data.data;
    },
  });

export const useJobApplicantsQuery = (jobId: string, params: ApplicantListParams) =>
  useQuery({
    queryKey: ["job-applicants", jobId, params],
    enabled: Boolean(jobId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<PaginatedResponse<JobApplicationItem>>(
        `/admin/jobs/${jobId}/applicants`,
        { params }
      );
      return data;
    },
  });

export const useApplicationDetailQuery = (applicationId: string | null) =>
  useQuery({
    queryKey: ["application-detail", applicationId],
    enabled: Boolean(applicationId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: JobApplicationDetail }>(
        `/admin/applications/${applicationId}`
      );
      return data.data;
    },
  });

export const useUpdateApplicationStatusMutation = (jobId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      applicationId: string;
      status: Exclude<ApplicationStatus, "PENDING">;
      rejectionReason?: string;
    }) => {
      const { data } = await axiosInstance.patch(
        `/admin/applications/${payload.applicationId}/status`,
        { status: payload.status, rejectionReason: payload.rejectionReason }
      );
      return data;
    },
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ["job-applicants", jobId] });
      qc.invalidateQueries({ queryKey: ["application-detail"] });
      toast.success(`Applicant status updated to ${vars.status}`);
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to update applicant status")),
  });
};