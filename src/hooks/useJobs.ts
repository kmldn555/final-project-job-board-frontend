// [FE] src/hooks/useJobs.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/axios";
import type { JobFormValues } from "@/lib/job.validator";
import type { JobListParams, JobPosting, PaginatedResponse } from "@/types/job.types";

const getErrorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;

export const buildJobFormData = (values: JobFormValues, file?: File | null): FormData => {
  const fd = new FormData();
  fd.append("jobTitle", values.jobTitle);
  fd.append("category", values.category);
  fd.append("province", values.province);
  fd.append("city", values.city);
  if (values.latitude !== undefined) fd.append("latitude", String(values.latitude));
  if (values.longitude !== undefined) fd.append("longitude", String(values.longitude));
  fd.append("deadline", values.deadline);
  fd.append("description", values.description);
  fd.append("tags", values.tagsInput);
  fd.append("isPublished", String(values.isPublished));
  fd.append("hasPreSelectionTest", String(values.hasPreSelectionTest));
  if (values.salaryMin) fd.append("salaryMin", values.salaryMin);
  if (values.salaryMax) fd.append("salaryMax", values.salaryMax);
  if (file) fd.append("banner", file);
  return fd;
};

export const useJobsQuery = (params: JobListParams) =>
  useQuery({
    queryKey: ["admin-jobs", params],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PaginatedResponse<JobPosting>>("/admin/jobs", {
        params,
      });
      return data;
    },
  });

export const useCreateJobMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { values: JobFormValues; file?: File | null }) =>
      axiosInstance.post("/admin/jobs", buildJobFormData(payload.values, payload.file)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-jobs"] });
      toast.success("Job posting created successfully");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to create job posting")),
  });
};

export const useUpdateJobMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { id: string; values: JobFormValues; file?: File | null }) =>
      axiosInstance.put(
        `/admin/jobs/${payload.id}`,
        buildJobFormData(payload.values, payload.file)
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-jobs"] });
      toast.success("Job posting updated successfully");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to update job posting")),
  });
};

export const useTogglePublishMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (jobId: string) => {
      const { data } = await axiosInstance.patch<{ message?: string }>(
        `/admin/jobs/${jobId}/publish`
      );
      return data;
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["admin-jobs"] });
      toast.success(res.message || "Job publish status updated");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to update job status")),
  });
};

export const useDeleteJobMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (jobId: string) => axiosInstance.delete(`/admin/jobs/${jobId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-jobs"] });
      toast.success("Job posting deleted successfully");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to delete job posting")),
  });
};