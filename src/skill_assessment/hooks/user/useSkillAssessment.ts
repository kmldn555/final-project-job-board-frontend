import { useMutation, useQuery } from "@tanstack/react-query";
import type {
  GetUserAssessmentHistoryParams,
  GetUserAssessmentsParams,
  SaveAssessmentAnswerRequest,
  UserAssessmentDetail,
  UserAssessmentResultResponse,
  UserAssessmentWorkspaceResponse,
} from "@/skill_assessment/types/user/skillAssessmentTypes";
import {
  getUserAssessmentDetail,
  getUserAssessmentHistory,
  getUserAssessmentResult,
  getUserAssessments,
  getUserAssessmentWorkspace,
  saveAssessmentAnswer,
  startUserAssessment,
  submitAssessmentAttempt,
} from "@/skill_assessment/API/user/skillAssessmentAPI";
import { toast } from "sonner";
import type { AxiosError } from "axios";

// User Assessment Listing
export const useUserAssessments = (params?: GetUserAssessmentsParams) => {
  return useQuery({
    queryKey: ["user-assessments", params],
    queryFn: () => getUserAssessments(params),
  });
};

// User Assessment Detail
export const useUserAssessmentDetail = (id: string) => {
  return useQuery<UserAssessmentDetail>({
    queryKey: ["user-assessment-detail", id],
    queryFn: () => getUserAssessmentDetail(id),
    enabled: Boolean(id),
  });
};

// Start / Resume Assessment
export const useStartUserAssessment = () => {
  return useMutation({
    mutationFn: (assessmentId: string) => startUserAssessment(assessmentId),
    onError: (error) => {
      toast.error(error.message || "Failed to start assessment.");
    },
  });
};

// Get Assessment Workspace
export const useUserAssessmentWorkspace = (attemptId: string) => {
  return useQuery<UserAssessmentWorkspaceResponse>({
    queryKey: ["user-assessment-workspace", attemptId],
    queryFn: () => getUserAssessmentWorkspace(attemptId),
    enabled: Boolean(attemptId),
  });
};

export const useSaveAssessmentAnswer = () => {
  return useMutation({
    mutationFn: ({
      attemptId,
      questionId,
      data,
    }: {
      attemptId: string;
      questionId: string;
      data: SaveAssessmentAnswerRequest;
    }) => saveAssessmentAnswer(attemptId, questionId, data),

    onSuccess: () => {
      toast.success("Answer saved successfully.");
    },

    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message || "Failed to save answer.");
    },
  });
};

// Submit Assessment Attempt
export const useSubmitAssessment = () => {
  return useMutation({
    mutationFn: (attemptId: string) => submitAssessmentAttempt(attemptId),

    onSuccess: () => {
      toast.success("Assessment submitted successfully.");
    },

    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(
        error.response?.data.message || "Failed to submit assessment.",
      );
    },
  });
};

// Get User Assessment Result
export const useUserAssessmentResult = (attemptId: string) => {
  return useQuery<UserAssessmentResultResponse>({
    queryKey: ["user-assessment-result", attemptId],
    queryFn: () => getUserAssessmentResult(attemptId),
    enabled: Boolean(attemptId),
  });
};

export const useUserAssessmentHistory = (
  params?: GetUserAssessmentHistoryParams,
) => {
  return useQuery({
    queryKey: ["user-assessment-history", params],
    queryFn: () => getUserAssessmentHistory(params),
  });
};
