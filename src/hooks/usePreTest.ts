// [FE] src/hooks/usePreTest.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { useAuthStore } from "@/stores/authStore";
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

// Pre-test adalah bagian dari alur lamaran; endpoint-nya dijaga untuk kandidat
// dengan email terverifikasi. Jangan panggil API saat belum memenuhi syarat.
const useVerifiedCandidateEnabled = (enabled = true) => {
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.user?.role);
  const isEmailVerified = useAuthStore(
    (state) => state.user?.isEmailVerified ?? false
  );

  return (
    enabled &&
    isInitialized &&
    isAuthenticated &&
    role === "USER" &&
    isEmailVerified
  );
};

export const useApplicantPreTestQuery = (jobId: string) => {
  const enabled = useVerifiedCandidateEnabled(Boolean(jobId));

  return useQuery({
    queryKey: ["applicant-pretest", jobId],
    enabled,
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ data: PublicPreTestResponse }>(
        `/jobs/${jobId}/pre-test/questions`
      );
      return data.data;
    },
  });
};

export const useSubmitPreTestMutation = (jobId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (answers: { questionId: string; selectedOptionId: string }[]) => {
      const { data } = await axiosInstance.post<{ data: PreTestSubmitResult }>(
        `/jobs/${jobId}/pre-test/submit`,
        { answers }
      );
      return data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["my-applications"] });
      void queryClient.invalidateQueries({ queryKey: ["my-application"] });
      void queryClient.invalidateQueries({
        queryKey: ["my-application-for-job", jobId],
      });
    },
  });
};