import { ArrowUpRight, BookOpen, FileQuestion } from "lucide-react";
import type { GetAssessmentsResponse } from "../../types/developer/skillAssessmentTypes";

type HeaderProps = Pick<
  GetAssessmentsResponse["statistics"],
  "totalAssessments" | "publishedCount" | "draftCount"
>;

export default function Header({
  totalAssessments,
  publishedCount,
  draftCount,
}: HeaderProps) {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Assessment Management
          </h1>

          <p className="mt-1 text-sm text-ink-3">
            Manage assessments and monitor their publication status.
          </p>
        </div>
      </div>
      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Assessments */}
        <div className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
              <BookOpen size={23} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-3">
                Total Assessments
              </p>

              <p className="mt-1 text-3xl font-bold tracking-tight text-ink">
                {totalAssessments}
              </p>
            </div>
          </div>
        </div>

        {/* Published */}
        <div className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <ArrowUpRight size={23} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-3">Published</p>

              <p className="mt-1 text-3xl font-bold tracking-tight text-ink">
                {publishedCount}
              </p>
            </div>
          </div>
        </div>

        {/* Draft */}
        <div className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <FileQuestion size={23} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-3">Draft</p>

              <p className="mt-1 text-3xl font-bold tracking-tight text-ink">
                {draftCount}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
