// [FE] src/hooks/useInterviews.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/axios";
import type { PaginatedResponse } from "@/types/job.types";
import type {
  BatchInterviewSlotDraft,
  EligibleCandidateItem,
  InterviewFilterParams,
  InterviewScheduleItem,
} from "@/types/interview.types";

const getErrorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;

export const useInterviewsQuery = (params: InterviewFilterParams) =>
  useQuery({
    queryKey: ["admin-interviews", params],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PaginatedResponse<InterviewScheduleItem>>(
        "/admin/interviews",
        { params }
      );
      return data;
    },
  });

export const useEligibleCandidatesQuery = (enabled: boolean) =>
  useQuery({
    queryKey: ["interview-candidates"],
    enabled,
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: EligibleCandidateItem[] }>(
        "/admin/interviews/candidates"
      );
      return data.data;
    },
  });

export const useCreateBatchInterviewsMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (items: BatchInterviewSlotDraft[]) =>
      axiosInstance.post("/admin/interviews", {
        items: items.map((i) => ({ ...i, scheduledAt: new Date(i.scheduledAt).toISOString() })),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-interviews"] });
      qc.invalidateQueries({ queryKey: ["job-applicants"] });
      toast.success("Interview schedules created and invitation emails sent");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to schedule interviews")),
  });
};

export const useUpdateInterviewMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      scheduledAt: string;
      locationOrLink: string;
      notes?: string;
    }) =>
      axiosInstance.put(`/admin/interviews/${payload.id}`, {
        scheduledAt: new Date(payload.scheduledAt).toISOString(),
        locationOrLink: payload.locationOrLink,
        notes: payload.notes,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-interviews"] });
      toast.success("Interview schedule updated");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to update interview")),
  });
};

export const useDeleteInterviewMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => axiosInstance.delete(`/admin/interviews/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-interviews"] });
      toast.success("Interview schedule cancelled");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to cancel interview")),
  });
};

export const useTriggerH1ReminderMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await axiosInstance.post<{ data: { processedCount: number } }>(
        "/admin/interviews/trigger-reminder"
      );
      return data.data;
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["admin-interviews"] });
      toast.success(`H-1 reminder check completed: ${res.processedCount} interview(s) notified`);
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to run H-1 reminder check")),
  });
};