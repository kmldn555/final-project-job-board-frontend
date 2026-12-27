import { axiosInstance } from "@/lib/axios";
import type {
  CreateAssessmentRequest,
  CreateAssessmentResponse,
  GetAssessmentDetailResponse,
  GetAssessmentsParams,
  GetAssessmentsResponse,
  UpdateAssessmentRequest,
  UpdateAssessmentResponse,
} from "../../types/developer/skillAssessmentTypes";

export const getAssessments = async (
  params?: GetAssessmentsParams,
): Promise<GetAssessmentsResponse> => {
  const response = await axiosInstance.get<GetAssessmentsResponse>(
    "/api/developer/assessments",
    {
      params,
    },
  );

  return response.data;
};

export const createAssessment = async (
  data: CreateAssessmentRequest,
): Promise<CreateAssessmentResponse> => {
  const formData = new FormData();

  formData.append("title", data.title);
  formData.append("description", data.description);
  formData.append("skillName", data.skillName);
  formData.append("status", data.status);
  formData.append("questions", JSON.stringify(data.questions));

  if (data.badgeName !== undefined) {
    formData.append("badgeName", data.badgeName);
  }

  if (data.badgeFile) {
    formData.append("badgeFile", data.badgeFile);
  }

  const response = await axiosInstance.post<CreateAssessmentResponse>(
    "/api/developer/assessments",
    formData,
  );

  return response.data;
};

// fitur edit(update)

export const updateAssessment = async (
  id: string,
  data: UpdateAssessmentRequest,
): Promise<UpdateAssessmentResponse> => {
  const formData = new FormData();

  formData.append("title", data.title);
  formData.append("description", data.description);
  formData.append("skillName", data.skillName);
  formData.append("status", data.status);
  formData.append("removeBadge", String(data.removeBadge));
  formData.append("questions", JSON.stringify(data.questions));

  if (data.badgeName !== undefined) {
    formData.append("badgeName", data.badgeName);
  }

  if (data.badgeFile) {
    formData.append("badgeFile", data.badgeFile);
  }

  const response = await axiosInstance.patch<UpdateAssessmentResponse>(
    `/api/developer/assessments/${id}`,
    formData,
  );

  return response.data;
};

export const getAssessmentDetail = async (
  id: string,
): Promise<GetAssessmentDetailResponse> => {
  const response = await axiosInstance.get<GetAssessmentDetailResponse>(
    `/api/developer/assessments/${id}`,
  );

  return response.data;
};

// fitur delete
export const deleteAssessment = async (
  id: string,
): Promise<{ message: string }> => {
  const response = await axiosInstance.delete<{ message: string }>(
    `/api/developer/assessments/${id}`,
  );

  return response.data;
};
