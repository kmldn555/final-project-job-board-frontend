// get skill assessment

export type AssessmentStatus = "PUBLISHED" | "DRAFT";

export interface GetAssessmentsParams {
  page?: number;
  take?: number;
  search?: string;
  status?: AssessmentStatus;
  sortOrder?: "asc" | "desc";
}

export interface Assessment {
  id: string;
  title: string;
  skillName: string;
  questions: number;
  status: AssessmentStatus;
  updatedAt: string;
}

export interface GetAssessmentsResponse {
  statistics: {
    totalAssessments: number;
    publishedCount: number;
    draftCount: number;
  };
  assessments: Assessment[];
  pagination: {
    page: number;
    take: number;
    totalItems: number;
    totalPages: number;
  };
}

// create assessment request

export interface CreateAssessmentOption {
  label: "A" | "B" | "C";
  optionText: string;
  isCorrect: boolean;
}

export interface CreateAssessmentQuestion {
  questionText: string;
  options: {
    A: string;
    B: string;
    C: string;
  };
  correctAnswer: "A" | "B" | "C" | "";
}

export interface CreateAssessmentRequest {
  title: string;
  description: string;
  skillName: string;
  badgeName?: string;
  badgeFile?: File | null;
  status: AssessmentStatus;
  questions: CreateAssessmentQuestion[];
}

// create assessment response

export interface CreatedAssessmentOption {
  id: string;
  questionId: string;
  label: "A" | "B" | "C";
  optionText: string;
  isCorrect: boolean;
  deletedAt: string | null;
}

export interface CreatedAssessmentQuestion {
  id: string;
  assessmentId: string;
  questionText: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  assessmentOptions: CreatedAssessmentOption[];
}

export interface CreateAssessmentResponse {
  id: string;
  title: string;
  description: string;
  skillName: string;
  badgeName: string | null;
  badgeIconUrl: string | null;
  status: AssessmentStatus;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  assessmentQuestions: CreatedAssessmentQuestion[];
}

// get assessment detail

export interface AssessmentDetailOption {
  id: string;
  label: "A" | "B" | "C";
  optionText: string;
  isCorrect: boolean;
}

export interface AssessmentDetailQuestion {
  id: string;
  questionText: string;
  assessmentOptions: AssessmentDetailOption[];
}

export interface GetAssessmentDetailResponse {
  id: string;
  title: string;
  description: string;
  skillName: string;
  badgeName: string | null;
  badgeIconUrl: string | null;
  status: AssessmentStatus;
  assessmentQuestions: AssessmentDetailQuestion[];
}

// update assessment request

export interface UpdateAssessmentOption {
  id?: string;
  optionText: string;
}

export interface UpdateAssessmentQuestion {
  id?: string;
  questionText: string;
  options: {
    A: UpdateAssessmentOption;
    B: UpdateAssessmentOption;
    C: UpdateAssessmentOption;
  };
  correctAnswer: "A" | "B" | "C" | "";
}

export interface UpdateAssessmentRequest {
  title: string;
  description: string;
  skillName: string;
  badgeName?: string;
  badgeFile?: File | null;
  removeBadge: boolean;
  status: AssessmentStatus;
  questions: UpdateAssessmentQuestion[];
}

export interface UpdateAssessmentResponse {
  id: string;
  title: string;
  description: string;
  skillName: string;
  badgeName: string | null;
  badgeIconUrl: string | null;
  status: AssessmentStatus;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
