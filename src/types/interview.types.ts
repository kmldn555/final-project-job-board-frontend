// [FE] src/types/interview.types.ts
export interface InterviewScheduleItem {
  id: string;
  applicationId: string;
  scheduledAt: string;
  locationOrLink: string;
  notes?: string | null;
  isSent: boolean;
  application: {
    id: string;
    status: string;
    user: { id: string; fullName?: string | null; email: string; profilePic?: string | null };
    jobPosting: { id: string; jobTitle: string; city: string; category: string };
  };
}

export interface EligibleCandidateItem {
  id: string;
  status: string;
  user: { id: string; fullName?: string | null; email: string; profilePic?: string | null };
  jobPosting: { id: string; jobTitle: string };
}

export interface BatchInterviewSlotDraft {
  applicationId: string;
  scheduledAt: string;
  locationOrLink: string;
  notes: string;
}

export interface InterviewFilterParams {
  page: number;
  limit: number;
  jobId: string;
  search: string;
  dateFrom: string;
  dateTo: string;
  sortOrder: "asc" | "desc";
}