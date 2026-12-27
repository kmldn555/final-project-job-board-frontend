import type { PaginationMeta } from "./publicJob";

export type MyApplicationStatus =
  | "PENDING_TEST"
  | "PENDING"
  | "PROCESSED"
  | "INTERVIEW"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN";

export const MY_APPLICATION_STATUSES: MyApplicationStatus[] = [
  "PENDING_TEST",
  "PENDING",
  "PROCESSED",
  "INTERVIEW",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
];

export const MY_APPLICATION_STATUS_LABELS: Record<
  MyApplicationStatus,
  string
> = {
  PENDING_TEST: "Menunggu Pre-Test",
  PENDING: "Menunggu Review",
  PROCESSED: "Diproses",
  INTERVIEW: "Wawancara",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
  WITHDRAWN: "Ditarik",
};

export const MY_APPLICATION_STATUS_BADGE: Record<MyApplicationStatus, string> =
  {
    PENDING_TEST: "border-amber-200 bg-amber-50 text-amber-700",
    PENDING: "border-line bg-paper text-ink-2",
    PROCESSED: "border-sky-200 bg-sky-50 text-sky-700",
    INTERVIEW: "border-violet-200 bg-violet-50 text-violet-700",
    ACCEPTED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    REJECTED: "border-rose-200 bg-rose-50 text-rose-700",
    WITHDRAWN: "border-line bg-paper text-ink-3",
  };

export const MY_APPLICATION_STATUS_FILTERS: {
  value: "all" | MyApplicationStatus;
  label: string;
}[] = [
  { value: "all", label: "Semua status" },
  ...MY_APPLICATION_STATUSES.map((status) => ({
    value: status,
    label: MY_APPLICATION_STATUS_LABELS[status],
  })),
];

export const MY_APPLICATION_SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
] as const;

export type MyApplicationSort = (typeof MY_APPLICATION_SORT_OPTIONS)[number]["value"];

export interface MyApplicationJob {
  id: string;
  title: string;
  category: string;
  city: string;
  province: string | null;
  employmentType: string;
  workMode: string;
  salaryMin: number | null;
  salaryMax: number | null;
  bannerUrl: string | null;
  tags: string[];
  deadline: string;
  createdAt: string;
  isOpen: boolean;
  hasPreSelectionTest: boolean;
  passingScore: number | null;
  company: {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
    industry: string | null;
    city: string | null;
  };
}

export interface MyApplicationItem {
  id: string;
  status: MyApplicationStatus;
  expectedSalary: number;
  testScore: number | null;
  isPriority: boolean;
  createdAt: string;
  updatedAt: string;
  rejectionReason: string | null;
  cvUrl: string;
  cvFileName: string | null;
  canWithdraw: boolean;
  job: MyApplicationJob;
}

export interface ApplicationInterview {
  id: string;
  scheduledAt: string;
  locationOrLink: string;
  notes: string | null;
  createdAt: string;
}

export interface ApplicationStatusHistoryItem {
  id: string;
  status: MyApplicationStatus;
  note: string | null;
  createdAt: string;
}

export interface MyApplicationDetail extends MyApplicationItem {
  interviews: ApplicationInterview[];
  statusHistory: ApplicationStatusHistoryItem[];
}

export interface MyApplicationsResponse {
  success: boolean;
  message: string;
  data: MyApplicationItem[];
  meta: PaginationMeta;
}

export interface MyApplicationDetailResponse {
  success: boolean;
  message: string;
  data: MyApplicationDetail;
}

export interface ApplyJobResponse {
  success: boolean;
  message: string;
  data: MyApplicationDetail;
}

export interface MyApplicationForJob {
  applied: boolean;
  application: {
    id: string;
    jobId: string;
    status: MyApplicationStatus;
    testScore: number | null;
    testRequired: boolean;
    createdAt: string;
  } | null;
}

export interface MyApplicationForJobResponse {
  success: boolean;
  message: string;
  data: MyApplicationForJob;
}
