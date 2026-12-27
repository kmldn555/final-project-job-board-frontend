// [FE] src/types/applicant.types.ts
export type ApplicationStatus =
  | "PENDING_TEST"
  | "PENDING"
  | "PROCESSED"
  | "INTERVIEW"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN";

export const EDUCATION_OPTIONS = [
  "High School",
  "Diploma (D3)",
  "Bachelor (S1)",
  "Master (S2)",
  "Doctorate (S3)",
] as const;

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  PENDING_TEST: "Waiting Pre-Test",
  PENDING: "Pending Review",
  PROCESSED: "In Progress",
  INTERVIEW: "Interview",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

export interface ApplicantUserProfile {
  userId: string;
  birthDate?: string | null;
  gender?: string | null;
  educationLevel?: string | null;
  city?: string | null;
  address?: string | null;
}

export interface JobApplicationItem {
  id: string;
  userId: string;
  jobPostingId: string;
  cvUrl: string;
  expectedSalary?: number | null;
  testScore?: number | null;
  status: ApplicationStatus;
  rejectionReason?: string | null;
  isPriority: boolean;
  createdAt: string;
  user: {
    id: string;
    fullName?: string | null;
    email: string;
    phone?: string | null;
    profilePic?: string | null;
    userProfile?: ApplicantUserProfile | null;
  };
}

export interface JobApplicationDetail extends JobApplicationItem {
  testAnswers: {
    id: string;
    question: { id: string; questionText: string };
    option: { id: string; option: string; isCorrect: boolean };
  }[];
}

export interface ApplicantListParams {
  page: number;
  limit: number;
  name: string;
  minAge: string;
  maxAge: string;
  maxExpectedSalary: string;
  education: string;
  status: string;
}

export const calculateAgeFromBirthDate = (birthDate?: string | null): number | null => {
  if (!birthDate) return null;
  const dob = new Date(birthDate);
  if (Number.isNaN(dob.getTime())) return null;
  const diff = Date.now() - dob.getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
};

export const formatIdr = (amount?: number | null): string =>
  amount != null ? `Rp ${amount.toLocaleString("id-ID")}` : "-";