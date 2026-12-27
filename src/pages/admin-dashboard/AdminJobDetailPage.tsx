// [FE] src/pages/AdminJobDetailPage.tsx
import { useState, useCallback } from "react";
import { useParams, Link } from "react-router";
import { ArrowLeft, MapPin, Calendar, ClipboardCheck, CalendarClock } from "lucide-react";
import { useQueryStates, parseAsInteger, parseAsString } from "nuqs";
import type { ApplicantListParams, JobApplicationItem } from "@/types/applicant.types";
import {
  useAdminJobDetailQuery,
  useJobApplicantsQuery,
  useUpdateApplicationStatusMutation,
} from "@/hooks/useApplicants";
import { ApplicantFilterBar } from "@/components/filters/ApplicantFilterBar";
import { ApplicantTable } from "@/components/tables/ApplicantTable";
import { PaginationBar } from "@/components/tables/PaginationBar";
import { CvPreviewModal } from "@/components/modals/CvPreviewModal";
import { UpdateStatusModal } from "@/components/modals/UpdateStatusModal";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const applicantSearchParsers = {
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(10),
  name: parseAsString.withDefault(""),
  minAge: parseAsString.withDefault(""),
  maxAge: parseAsString.withDefault(""),
  maxExpectedSalary: parseAsString.withDefault(""),
  education: parseAsString.withDefault(""),
  status: parseAsString.withDefault(""),
};

export const AdminJobDetailPage = () => {
  useDocumentTitle("Job Details | HireHub");

  const { jobId = "" } = useParams();
  const [params, setParams] = useQueryStates(applicantSearchParsers, {
    history: "push",
  });
  const [previewTarget, setPreviewTarget] = useState<{
    app: JobApplicationItem;
    mode: "cv" | "detail";
  } | null>(null);
  const [statusTarget, setStatusTarget] = useState<JobApplicationItem | null>(null);

  const { data: job } = useAdminJobDetailQuery(jobId);
  const { data: applicantsRes, isLoading } = useJobApplicantsQuery(jobId, params);
  const updateStatusMutation = useUpdateApplicationStatusMutation(jobId);

  const handleChangeParams = useCallback(
    (next: Partial<ApplicantListParams>) => {
      void setParams(next);
    },
    [setParams]
  );

  const handleReset = useCallback(() => {
    void setParams(null);
  }, [setParams]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-sheet p-6 shadow-[var(--shadow-card)]">
        <Link
          to="/admin/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-ink hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Job Postings
        </Link>

        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-ink">{job?.jobTitle || "Job Details"}</h1>
              {job && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    job.isPublished
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-line bg-sheet text-ink-3"
                  }`}
                >
                  {job.isPublished ? "Published" : "Draft"}
                </span>
              )}
            </div>
            {job && (
              <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-3">
                <span>{job.category}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {job.city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Deadline:{" "}
                  {new Date(job.deadline).toLocaleDateString("en-US", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/admin/jobs/${jobId}/pre-test`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-sheet px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper"
            >
              <ClipboardCheck className="h-4 w-4 text-accent-ink" /> Manage Pre-Test (25 Q)
            </Link>
            <Link
              to="/admin/interviews"
              className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink-2"
            >
              <CalendarClock className="h-4 w-4 text-accent" /> Schedule Interviews
            </Link>
          </div>
        </div>
      </section>

      <ApplicantFilterBar
        params={params}
        onChangeParams={handleChangeParams}
        onReset={handleReset}
      />

      <ApplicantTable
        applicants={applicantsRes?.data ?? []}
        isLoading={isLoading}
        onPreviewCv={(app) => setPreviewTarget({ app, mode: "cv" })}
        onViewDetail={(app) => setPreviewTarget({ app, mode: "detail" })}
        onChangeStatus={(app) => setStatusTarget(app)}
      />

      <PaginationBar
        page={params.page}
        totalPages={applicantsRes?.meta.totalPages ?? 1}
        totalItems={applicantsRes?.meta.totalItems ?? 0}
        itemLabel="applicants"
        onPageChange={(page) => handleChangeParams({ page })}
      />

      <CvPreviewModal
        application={previewTarget?.app ?? null}
        mode={previewTarget?.mode ?? "cv"}
        onClose={() => setPreviewTarget(null)}
      />

      <UpdateStatusModal
        application={statusTarget}
        isSubmitting={updateStatusMutation.isPending}
        onClose={() => setStatusTarget(null)}
        onConfirmStatus={(applicationId, status, rejectionReason) =>
          updateStatusMutation.mutateAsync({ applicationId, status, rejectionReason })
        }
      />
    </div>
  );
};