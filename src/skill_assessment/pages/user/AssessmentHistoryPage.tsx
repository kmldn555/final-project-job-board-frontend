import { useUserAssessmentHistory } from "@/skill_assessment/hooks/user/useSkillAssessment";
import type { UserAssessmentHistoryFilter } from "@/skill_assessment/types/user/skillAssessmentTypes";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  CircleX,
  ClipboardList,
  Eye,
  Search,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useDebounceValue } from "usehooks-ts";

// ==============================
// CONSTANTS
// ==============================

const PAGE_SIZE = 9;

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "PASSED", label: "Passed" },
  { value: "FAILED", label: "Failed" },
  { value: "IN_PROGRESS", label: "In Progress" },
];

// ==============================
// HELPERS
// ==============================

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

// ==============================
// STYLES
// ==============================

const statusStyles: Record<"IN_PROGRESS" | "PASSED" | "FAILED", string> = {
  IN_PROGRESS: "bg-amber-500/10 text-amber-600",
  PASSED: "bg-emerald-500/10 text-emerald-600",
  FAILED: "bg-red-500/10 text-red-600",
};

const statusLabels: Record<"IN_PROGRESS" | "PASSED" | "FAILED", string> = {
  IN_PROGRESS: "In Progress",
  PASSED: "Passed",
  FAILED: "Failed",
};
// ==============================
// COMPONENT
// ==============================

export default function AssessmentHistory() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | UserAssessmentHistoryFilter
  >("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  // Debounce search selama 700 ms.
  const [debouncedSearch] = useDebounceValue(search, 700);

  // Parameter untuk backend.
  const queryParams = {
    page: currentPage,
    take: PAGE_SIZE,
    ...(debouncedSearch.trim() && {
      search: debouncedSearch.trim(),
    }),
    ...(statusFilter !== "ALL" && {
      status: statusFilter,
    }),
  };

  // Fetch assessment history.
  const { data, isPending, isError, refetch } =
    useUserAssessmentHistory(queryParams);

  // Data tabel.
  const attempts = data?.attempts ?? [];

  // Summary untuk card.
  const summary = data?.summary;

  // Pagination dari backend.
  const pagination = data?.pagination;

  const totalItems = pagination?.totalItems ?? 0;
  const totalPages = pagination?.totalPages ?? 0;

  const hasActiveFilters =
    Boolean(debouncedSearch.trim()) || statusFilter !== "ALL";

  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE;

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: "ALL" | UserAssessmentHistoryFilter) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearch("");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <main className="min-h-screen w-full min-w-0 bg-paper p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        {/* PAGE HEADER */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink">Assessment History</h1>
            <p className="mt-1 text-sm text-ink-3">
              View the results of your previous skill assessments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/user-list-assessment")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft"
          >
            <ArrowLeft size={17} />
            Back to Assessments
          </button>
        </section>

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Total Ujian */}
          <div className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
                <ClipboardList size={23} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-ink-3">Total Attempts</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-ink">
                  {summary?.totalAttempts ?? 0}
                </p>
              </div>
            </div>
          </div>

          {/* Lulus */}
          <div className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <BadgeCheck size={23} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-ink-3">Passed</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-ink">
                  {summary?.passedAttempts ?? 0}
                </p>
              </div>
            </div>
          </div>

          {/* Tidak Lulus */}
          <div className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
                <CircleX size={23} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-ink-3">Failed</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-ink">
                  {summary?.failedAttempts ?? 0}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* TOOLBAR */}
        <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-sheet px-3.5 py-3 transition-colors focus-within:border-accent">
              <Search size={18} className="shrink-0 text-ink-3" />

              <input
                type="text"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search assessment or skill name..."
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
              />

              <button
                type="button"
                onClick={handleReset}
                className="shrink-0 text-xs font-medium text-ink-3 transition-colors hover:text-accent-ink"
              >
                Reset
              </button>
            </div>

            {/* Status Filter */}
            <div className="flex shrink-0 items-center gap-3 rounded-xl border border-line bg-sheet px-3.5 py-2.5">
              <label
                htmlFor="status"
                className="shrink-0 text-xs font-medium text-ink-3"
              >
                Status
              </label>

              <select
                id="status"
                value={statusFilter}
                onChange={(e) =>
                  handleStatusFilter(
                    e.target.value as "ALL" | UserAssessmentHistoryFilter,
                  )
                }
                className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none lg:w-40"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* HISTORY LIST */}
        {isPending ? (
          /* LOADING STATE */
          <section className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5 table-fixed text-left">
                <colgroup>
                  <col className="w-[35%]" />
                  <col className="w-[20%]" />
                  <col className="w-[12%]" />
                  <col className="w-[15%]" />
                  <col className="w-[18%]" />
                </colgroup>
                <thead className="border-b border-line bg-paper">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-ink-3">
                    <th className="px-5 py-4">Assessment</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Score</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line">
                  {Array.from({ length: PAGE_SIZE }).map((_, index) => (
                    <tr key={index}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-10 animate-pulse rounded-lg bg-gray-200" />
                          <div className="space-y-2">
                            <div className="h-3 w-32 animate-pulse rounded bg-gray-200" />
                            <div className="h-2.5 w-20 animate-pulse rounded bg-gray-200" />
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="h-6 w-28 animate-pulse rounded-full bg-gray-200" />
                      </td>

                      <td className="px-5 py-4">
                        <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-2">
                          <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
                          <div className="h-2.5 w-20 animate-pulse rounded bg-gray-200" />
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="ml-auto h-9 w-28 animate-pulse rounded-lg bg-gray-200" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : isError ? (
          /* ERROR STATE */
          <section className="flex flex-col items-center justify-center rounded-2xl border border-line bg-sheet px-5 py-16 text-center shadow-card">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-red-500/10">
              <CircleX size={30} className="text-red-600" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-ink">
              Failed to Load History
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-3">
              An error occurred while retrieving your assessment history. Please
              try again.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent/90"
            >
              Try Again
            </button>
          </section>
        ) : attempts.length === 0 && !hasActiveFilters ? (
          /* EMPTY STATE: BELUM ADA RIWAYAT */
          <section className="flex flex-col items-center justify-center rounded-2xl border border-line bg-sheet px-5 py-16 text-center shadow-card">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-accent-soft">
              <ClipboardList size={30} className="text-accent-ink" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-ink">
              No Assessment History Yet
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-3">
              You haven't taken any skill assessments yet. Start your first
              assessment now!
            </p>

            <button
              type="button"
              onClick={() => navigate("/user-list-assessment")}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent/90"
            >
              Browse Assessments
              <ArrowRight size={17} />
            </button>
          </section>
        ) : attempts.length === 0 ? (
          /* EMPTY STATE: SEARCH / FILTER */
          <section className="flex flex-col items-center justify-center rounded-2xl border border-line bg-sheet px-5 py-16 text-center shadow-card">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-accent-soft">
              <Search size={30} className="text-accent-ink" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-ink">
              No Results Found
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-3">
              No assessment history matches your search or filter criteria.
            </p>
          </section>
        ) : (
          /* HISTORY TABLE */
          <section className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5 table-fixed text-left">
                <colgroup>
                  <col className="w-[35%]" />
                  <col className="w-[20%]" />
                  <col className="w-[12%]" />
                  <col className="w-[15%]" />
                  <col className="w-[18%]" />
                </colgroup>
                <thead className="border-b border-line bg-paper">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-ink-3">
                    <th className="px-5 py-4">Assessment</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Score</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line">
                  {attempts.map((item) => {
                    const isInProgress = item.status === "IN_PROGRESS";

                    const resultStatus = isInProgress
                      ? "IN_PROGRESS"
                      : item.isPassed
                        ? "PASSED"
                        : "FAILED";

                    const displayDate = isInProgress
                      ? item.startedAt
                      : (item.submittedAt ?? item.startedAt);

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-accent-soft/30"
                      >
                        {/* ASSESSMENT */}
                        <td className="px-5 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent-soft">
                              <ClipboardList
                                size={20}
                                className="text-accent-ink"
                              />

                              {item.assessment.badgeIconUrl && (
                                <img
                                  src={item.assessment.badgeIconUrl}
                                  alt=""
                                  className="absolute inset-0 size-full bg-accent-soft object-contain"
                                  onError={(event) => {
                                    event.currentTarget.style.display = "none";
                                  }}
                                />
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ink">
                                {item.assessment.title}
                              </p>
                              <p className="mt-1 text-xs text-ink-3">
                                {item.assessment.skillName}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* STATUS */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[resultStatus]}`}
                          >
                            <span className="size-1.5 rounded-full bg-current" />
                            {statusLabels[resultStatus]}
                          </span>
                        </td>

                        {/* SCORE */}
                        <td className="px-5 py-4">
                          {isInProgress ? (
                            <span className="text-sm text-ink-3">-</span>
                          ) : (
                            <span className="text-sm font-bold text-ink">
                              {item.score !== null ? `${item.score}/100` : "-"}
                            </span>
                          )}
                        </td>

                        {/* DATE */}
                        <td className="px-5 py-4">
                          <div>
                            <p className="text-sm font-medium text-ink">
                              {formatDate(displayDate)}
                            </p>
                            <p className="mt-1 text-xs text-ink-3">
                              {isInProgress ? "Start Date" : "Completion Date"}
                            </p>
                          </div>
                        </td>

                        {/* ACTION */}
                        <td className="px-5 py-4 text-right">
                          {isInProgress ? (
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/assessment-workspace/${item.id}`)
                              }
                              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-accent/90"
                            >
                              Continue Assessment
                              <ArrowRight size={15} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/assessment-result/${item.id}`)
                              }
                              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-accent-soft"
                            >
                              <Eye size={15} />
                              View Result
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {totalItems > 0 && (
              <div className="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <p className="text-sm text-ink-3">
                  Showing{" "}
                  <span className="font-medium text-ink">{startIndex + 1}</span>
                  {" - "}
                  <span className="font-medium text-ink">
                    {Math.min(currentPage * PAGE_SIZE, totalItems)}
                  </span>
                  {" of "}
                  <span className="font-medium text-ink">
                    {totalItems}
                  </span>{" "}
                  attempts
                </p>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                    aria-label="Previous page"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-2 transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <span className="text-sm font-medium text-ink">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                    aria-label="Next page"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-2 transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} className="rotate-180" />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
