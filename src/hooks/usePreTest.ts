// [FE] src/hooks/usePreTest.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import type {
  AdminPreTestResponse,
  PreTestQuestionDraft,
  PreTestSubmitResult,
  PublicPreTestResponse,
} from "@/types/preTest.types";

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
    mutationFn: async (payload: { passingScore: number; questions: PreTestQuestionDraft[] }) => {
      const sanitized = payload.questions.map((q) => ({
        questionText: q.questionText.trim(),
        options: q.options.map((o) => ({ option: o.option.trim(), isCorrect: o.isCorrect })),
      }));
      const { data } = await axiosInstance.put(`/admin/jobs/${jobId}/pre-test`, {
        passingScore: payload.passingScore,
        questions: sanitized,
      });
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-pretest", jobId] });
      qc.invalidateQueries({ queryKey: ["admin-jobs"] });
    },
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
  });