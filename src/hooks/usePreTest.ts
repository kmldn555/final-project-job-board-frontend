// [FE] src/hooks/usePreTest.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/axios";
import type {
  AdminPreTestResponse,
  PreTestQuestionDraft,
  PreTestSubmitResult,
  PublicPreTestResponse,
} from "@/types/preTest.types";

const getErrMsg = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;

export const useAdminPreTestQuery = (jobId: string) =>
  useQuery({
    queryKey: ["admin-pretest", jobId],
    enabled: Boolean(jobId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: AdminPreTestResponse }>(
        `/admin/jobs/${jobId}/pre-test`
      );
      return data.data;
    },
  });

export const useSavePreTestMutation = (jobId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      passingScore: number;
      durationMinutes: number;
      isPublished: boolean;
      questions: PreTestQuestionDraft[];
    }) => {
      const sanitized = payload.questions.map((q) => ({
        questionText: q.questionText.trim(),
        options: q.options.map((o) => ({ option: o.option.trim(), isCorrect: o.isCorrect })),
      }));
      const { data } = await axiosInstance.put(`/admin/jobs/${jobId}/pre-test`, {
        passingScore: payload.passingScore,
        durationMinutes: payload.durationMinutes,
        isPublished: payload.isPublished,
        questions: sanitized,
      });
      return data;
    },
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ["admin-pretest", jobId] });
      qc.invalidateQueries({ queryKey: ["admin-jobs"] });
      toast.success(
        vars.isPublished
          ? "Pre-selection test published successfully"
          : "Pre-selection test saved as draft"
      );
    },
    onError: (err) => toast.error(getErrMsg(err, "Failed to save pre-selection test")),
  });
};

export const useDeletePreTestMutation = (jobId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => axiosInstance.delete(`/admin/jobs/${jobId}/pre-test`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-pretest", jobId] });
      qc.invalidateQueries({ queryKey: ["admin-jobs"] });
      toast.success("Pre-selection test deleted");
    },
    onError: (err) => toast.error(getErrMsg(err, "Failed to delete pre-selection test")),
  });
};

export const useApplicantPreTestQuery = (jobId: string) =>
  useQuery({
    queryKey: ["applicant-pretest", jobId],
    enabled: Boolean(jobId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: PublicPreTestResponse }>(
        `/jobs/${jobId}/pre-test/questions`
      );
      return data.data;
    },
  });

export const useSubmitPreTestMutation = (jobId: string) =>
  useMutation({
    mutationFn: async (answers: { questionId: string; selectedOptionId: string }[]) => {
      const { data } = await axiosInstance.post<{ data: PreTestSubmitResult }>(
        `/jobs/${jobId}/pre-test/submit`,
        { answers }
      );
      return data.data;
    },
    onSuccess: () => toast.success("Pre-selection test submitted and graded"),
    onError: (err) => toast.error(getErrMsg(err, "Failed to submit pre-selection test")),
  });