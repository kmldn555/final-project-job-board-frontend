import { axiosInstance } from "@/lib/axios";
import type {
  GetUserAssessmentHistoryParams,
  GetUserAssessmentHistoryResponse,
  GetUserAssessmentsParams,
  GetUserAssessmentsResponse,
  SaveAssessmentAnswerRequest,
  SaveAssessmentAnswerResponse,
  StartUserAssessmentResponse,
  SubmitAssessmentResponse,
  UserAssessmentDetail,
  UserAssessmentResultResponse,
  UserAssessmentWorkspaceResponse
} from "@/skill_assessment/types/user/skillAssessmentTypes";

// User Assessment Listing
export const getUserAssessments = async (
  params?: GetUserAssessmentsParams,
): Promise<GetUserAssessmentsResponse> => {
  const response = await axiosInstance.get<GetUserAssessmentsResponse>(
    "/api/user/assessments",
    { params },
  );

  return response.data;
};

// User Assessment Detail
export const getUserAssessmentDetail = async (
  id: string,
): Promise<UserAssessmentDetail> => {
  const response = await axiosInstance.get<UserAssessmentDetail>(
    `/api/user/assessments/${id}`,
  );

  return response.data;
};

// Start/Resume User Assessment
export const startUserAssessment = async (
  assessmentId: string,
): Promise<StartUserAssessmentResponse> => {
  const response = await axiosInstance.post<StartUserAssessmentResponse>(
    `/api/user/assessments/${assessmentId}/start`,
  );

  return response.data;
};

// Get User Assessment Workspace
export const getUserAssessmentWorkspace = async (
  attemptId: string,
): Promise<UserAssessmentWorkspaceResponse> => {
  const response = await axiosInstance.get<UserAssessmentWorkspaceResponse>(
    `/api/user/attempts/${attemptId}/workspace`,
  );

  return response.data;
};

export const saveAssessmentAnswer = async (
  attemptId: string,
  questionId: string,
  data: SaveAssessmentAnswerRequest,
): Promise<SaveAssessmentAnswerResponse> => {
  const response = await axiosInstance.put<SaveAssessmentAnswerResponse>(
    `/api/user/attempts/${attemptId}/answers/${questionId}`,
    data,
  );

  return response.data;
};

// Submit Assessment Attempt
export const submitAssessmentAttempt = async (
  attemptId: string,
): Promise<SubmitAssessmentResponse> => {
  const response = await axiosInstance.post<SubmitAssessmentResponse>(
    `/api/user/attempts/${attemptId}/submit`,
  );

  return response.data;
};

// Get User Assessment Result
export const getUserAssessmentResult = async (
  attemptId: string,
): Promise<UserAssessmentResultResponse> => {
  const response = await axiosInstance.get<UserAssessmentResultResponse>(
    `/api/user/attempts/${attemptId}/result`,
  );

  return response.data;
};

export const getUserAssessmentHistory = async (
  params?: GetUserAssessmentHistoryParams,
): Promise<GetUserAssessmentHistoryResponse> => {
  const response = await axiosInstance.get<GetUserAssessmentHistoryResponse>(
    "/api/user/attempts",
    { params },
  );

  return response.data;
};

