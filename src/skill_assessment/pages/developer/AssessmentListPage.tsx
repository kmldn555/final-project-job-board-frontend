import Header from "@/skill_assessment/components/developer/Header";
import {
  useAssessments,
  useDeleteAssessment,
} from "@/skill_assessment/hooks/developer/useSkillAssessments";
import type {
  Assessment,
  AssessmentStatus,
} from "@/skill_assessment/types/developer/skillAssessmentTypes";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useDebounceValue } from "usehooks-ts";

const ITEMS_PER_PAGE = 5;

const statusStyles: Record<AssessmentStatus, string> = {
  PUBLISHED: "bg-emerald-500/10 text-emerald-600",
  DRAFT: "bg-amber-500/10 text-amber-600",
};

const statusLabels: Record<AssessmentStatus, string> = {
  PUBLISHED: "Published",
  DRAFT: "Draft",
};

export default function AssessmentListPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<AssessmentStatus | "ALL">(
    "ALL",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAssessment, setSelectedAssessment] =
    useState<Assessment | null>(null);

  const [debouncedSearch] = useDebounceValue(search, 700);

  const deleteAssessmentMutation = useDeleteAssessment();

  const { data } = useAssessments({
    page: currentPage,
    take: ITEMS_PER_PAGE,
    search: debouncedSearch,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });

  const assessments = data?.assessments ?? [];

  // Pagination
  const totalPages = data?.pagination.totalPages ?? 0;

  const totalItems = data?.pagination.totalItems ?? 0;

  const paginatedAssessments = assessments;

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  // Reset page when search/filter changes
  const handleSearch = (value: string) => {
    setSearch(value);
  };

  const handleStatusFilter = (value: AssessmentStatus | "ALL") => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Reset Search & Filter
  const handleReset = () => {
    setSearch("");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  // Delete Assessment
  const handleDelete = () => {
    if (!selectedAssessment) return;

    deleteAssessmentMutation.mutate(selectedAssessment.id, {
      onSuccess: () => {
        setSelectedAssessment(null);
      },
    });
  };

  return (
    <main className="min-h-screen min-w-0 bg-paper p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <Header
          totalAssessments={data?.statistics.totalAssessments ?? 0}
          draftCount={data?.statistics.draftCount ?? 0}
          publishedCount={data?.statistics.publishedCount ?? 0}
        />
        {/* Toolbar Card */}
        <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-sheet px-3.5 py-3 transition-colors focus-within:border-accent">
              <Search size={18} className="shrink-0 text-ink-3" />

              <input
                type="text"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search assessment name or skill..."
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

            {/* Filter & Create */}
            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Status Filter */}
              <div className="flex items-center gap-3 rounded-xl border border-line bg-sheet px-3.5 py-2.5 lg:w-auto">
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
                      e.target.value as AssessmentStatus | "ALL",
                    )
                  }
                  className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none lg:w-40"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>

              {/* Create Assessment */}
              <Link
                to="/create-assessment"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 py-3 text-sm font-semibold text-ink shadow-sm transition-all duration-200 hover:bg-accent/80 hover:shadow-md active:scale-[0.98]"
              >
                <CirclePlus size={17} />
                Create Assessment
              </Link>
            </div>
          </div>
        </section>

        {/* Assessment List Card */}
        <section className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-card">
          {/* Assessment List Header */}
          <div className="flex flex-col gap-2 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="font-bold text-ink">Assessment List</h2>

              <p className="mt-1 text-xs text-ink-3">
                Manage and organize your assessments.
              </p>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-275 table-fixed text-left">
              <colgroup>
                <col className="w-[27%]" />
                <col className="w-[17%]" />
                <col className="w-[12%]" />
                <col className="w-[12%]" />
                <col className="w-[17%]" />
                <col className="w-[15%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-line bg-paper/70">
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-ink-3">
                    Assessment Name
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-ink-3">
                    Skill
                  </th>

                  <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-ink-3">
                    Questions
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-ink-3">
                    Status
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-ink-3">
                    Last Updated
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-ink-3">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {paginatedAssessments.map((assessment) => (
                  <tr
                    key={assessment.id}
                    className="transition-colors hover:bg-paper/50"
                  >
                    {/* Assessment Name */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
                          <BookOpen size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="line-clamp-1 text-sm font-semibold text-ink">
                            {assessment.title}
                          </p>

                          <p className="mt-1 text-xs text-ink-3">
                            ID:{String(assessment.id).padStart(4, "0")}
                          </p>
                        </div>
                      </div>
                    </td>
                    {/* Skill */}
                    <td className="px-5 py-4">
                      <span className="text-sm text-ink-2">
                        {assessment.skillName}
                      </span>
                    </td>
                    {/* Questions */}
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`text-sm font-medium ${
                          assessment.questions === 25
                            ? "text-ink"
                            : "text-amber-600"
                        }`}
                      >
                        {assessment.questions}/25
                      </span>
                    </td>
                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[assessment.status]}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {statusLabels[assessment.status]}
                      </span>
                    </td>

                    {/* Last Updated */}
                    <td className="px-5 py-4">
                      <span className="whitespace-nowrap text-sm text-ink-3">
                        {new Intl.DateTimeFormat("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Asia/Jakarta",
                          timeZoneName: "short",
                        }).format(new Date(assessment.updatedAt))}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/edit-assessment/${assessment.id}`}
                          title="Edit assessment"
                          className="rounded-lg p-2 text-ink-3 transition-colors hover:bg-accent-soft hover:text-accent-ink"
                        >
                          <Pencil size={17} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setSelectedAssessment(assessment)}
                          title="Delete assessment"
                          className="rounded-lg p-2 text-ink-3 transition-colors hover:bg-red-500/10 hover:text-red-500"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {/* Empty State */}
                {paginatedAssessments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-paper text-ink-3">
                        <Search size={22} />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-ink">
                        No assessments found
                      </p>

                      <p className="mt-1 text-sm text-ink-3">
                        Try adjusting your search keyword or filters.
                      </p>

                      {(search || statusFilter !== "ALL") && (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="mt-4 text-sm font-semibold text-accent-ink hover:underline"
                        >
                          Clear Filters
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalItems > 0 && (
            <div className="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-sm text-ink-3">
                Showing{" "}
                <span className="font-medium text-ink">
                  {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                </span>
                {" - "}
                <span className="font-medium text-ink">
                  {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)}
                </span>
                {" of "}
                <span className="font-medium text-ink">{totalItems}</span>{" "}
                assessments
              </p>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-2 transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors ${
                      currentPage === page
                        ? "bg-accent text-ink"
                        : "text-ink-2 hover:bg-paper"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-2 transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Delete Confirmation Modal */}

      {selectedAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-line bg-sheet p-6 shadow-2xl">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedAssessment(null)}
              className="absolute right-4 top-4 rounded-lg p-2 text-ink-3 transition-colors hover:bg-paper hover:text-ink"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            {/* Modal Content */}
            <div className="pr-8">
              <h2 className="text-lg font-bold text-ink">Delete Assessment?</h2>

              <p className="mt-2 text-sm leading-relaxed text-ink-3">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-ink">
                  "{selectedAssessment.title}"
                </span>
                ? This action cannot be undone.
              </p>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedAssessment(null)}
                className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteAssessmentMutation.isPending}
                className="rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-600"
              >
                {deleteAssessmentMutation.isPending
                  ? "Deleting..."
                  : "Delete Assessment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
