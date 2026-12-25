// User Assessment Listing

import type { IssuedCertificate } from "./certificateTypes";

export interface GetUserAssessmentsParams {
  page?: number;
  take?: number;
  search?: string;
  skillName?: string;
}

export interface UserAssessment {
  id: string;
  title: string;
  skillName: string;
  badgeIconUrl: string | null;
}

export interface GetUserAssessmentsResponse {
  assessments: UserAssessment[];
  skills: string[];
  pagination: {
    page: number;
    take: number;
    totalItems: number;
    totalPages: number;
  };
}

// User Assessment Detail
export interface UserAssessmentDetail {
  id: string;
  title: string;
  skillName: string;
  description: string;
  badgeIconUrl: string | null;
}

export interface StartUserAssessmentData {
  action: "START" | "RESUME";
  assessment: {
    id: string;
  };
  attempt: {
    id: string;
    startedAt: string;
    expiresAt: string;
  };
}

export interface StartUserAssessmentResponse {
  message: string;
  data: StartUserAssessmentData;
}

// User Assessment Workspace

export interface AssessmentWorkspaceOption {
  id: string;
  label: "A" | "B" | "C";
  optionText: string;
}

export interface AssessmentWorkspaceQuestion {
  id: string;
  questionText: string;
  options: AssessmentWorkspaceOption[];
}

export interface AssessmentWorkspaceAnswer {
  questionId: string;
  selectedOptionId: string;
}

export interface UserAssessmentWorkspaceResponse {
  attempt: {
    id: string;
    startedAt: string;
    expiresAt: string;
  };
  assessment: {
    id: string;
    title: string;
    skillName: string;
    questions: AssessmentWorkspaceQuestion[];
  };
  answers: AssessmentWorkspaceAnswer[];
}

export interface SaveAssessmentAnswerRequest {
  selectedOptionId: string;
}

export interface SaveAssessmentAnswerData {
  id: string;
  questionId: string;
  selectedOptionId: string;
}

export interface SaveAssessmentAnswerResponse {
  message: string;
  data: SaveAssessmentAnswerData;
}

// Submit Assessment

export interface SubmitAssessmentData {
  attemptId: string;
  correctCount: number;
  incorrectCount: number;
  score: number;
  isPassed: boolean;
  passDate: string;
  certificate: IssuedCertificate | null;
}

export interface SubmitAssessmentResponse {
  message: string;
  data: SubmitAssessmentData;
}

// Get User Assessment Result
export interface UserAssessmentResultCertificate {
  id: string;
  certificateCode: string;
  certificateUrl: string | null;
  issuedAt: string;
}

export interface UserAssessmentResult {
  attemptId: string;
  title: string;
  skillName: string;
  passingScore: number;
  score: number;
  isPassed: boolean;
  correctCount: number;
  incorrectCount: number;
  submittedAt: string;
  certificate: UserAssessmentResultCertificate | null;
}

export interface UserAssessmentResultResponse {
  message: string;
  data: UserAssessmentResult;
}

// User Assessment History
export type UserAssessmentHistoryFilter = "PASSED" | "FAILED" | "IN_PROGRESS";

export interface GetUserAssessmentHistoryParams {
  page?: number;
  take?: number;
  search?: string;
  status?: UserAssessmentHistoryFilter;
}

export interface UserAssessmentHistoryItem {
  id: string;
  startedAt: string;
  submittedAt: string | null;
  status: "IN_PROGRESS" | "SUBMITTED";
  score: number | null;
  isPassed: boolean | null;
  assessment: {
    id: string;
    title: string;
    skillName: string;
    badgeIconUrl: string | null;
  };
}

export interface UserAssessmentHistorySummary {
  totalAttempts: number;
  passedAttempts: number;
  failedAttempts: number;
}

export interface GetUserAssessmentHistoryResponse {
  attempts: UserAssessmentHistoryItem[];
  pagination: {
    page: number;
    take: number;
    totalItems: number;
    totalPages: number;
  };
  summary: UserAssessmentHistorySummary;
}

// Upload Certificate
export interface UploadCertificateResponse {
  message: string;
  data: {
    id: string;
    certificateCode: string;
    certificateUrl: string;
  };
}
