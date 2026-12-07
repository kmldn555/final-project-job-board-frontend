import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Eye,
  FileQuestion,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

type AssessmentStatus = "PUBLISHED" | "DRAFT" | "ARCHIVED";

type Assessment = {
  id: number;
  title: string;
  skillName: string;
  questions: number;
  status: AssessmentStatus;
  updatedAt: string;
};

// Mock Data
const initialAssessments: Assessment[] = [
  {
    id: 1,
    title: "Frontend Development Fundamentals",
    skillName: "Frontend Development",
    questions: 25,
    status: "PUBLISHED",
    updatedAt: "Nov 24, 2026",
  },
  {
    id: 2,
    title: "Backend Development Fundamentals",
    skillName: "Backend Development",
    questions: 25,
    status: "PUBLISHED",
    updatedAt: "Nov 22, 2026",
  },
  {
    id: 3,
    title: "UI/UX Design Fundamentals",
    skillName: "UI/UX Design",
    questions: 25,
    status: "PUBLISHED",
    updatedAt: "Nov 20, 2026",
  },
  {
    id: 4,
    title: "Database Management",
    skillName: "Database Management",
    questions: 18,
    status: "DRAFT",
    updatedAt: "Nov 19, 2026",
  },
  {
    id: 5,
    title: "Advanced JavaScript Concepts",
    skillName: "JavaScript",
    questions: 25,
    status: "DRAFT",
    updatedAt: "Nov 18, 2026",
  },
  {
    id: 6,
    title: "Product Management Fundamentals",
    skillName: "Product Management",
    questions: 25,
    status: "ARCHIVED",
    updatedAt: "Nov 15, 2026",
  },
  {
    id: 7,
    title: "Data Analysis Fundamentals",
    skillName: "Data Analysis",
    questions: 25,
    status: "PUBLISHED",
    updatedAt: "Nov 12, 2026",
  },
  {
    id: 8,
    title: "Cybersecurity Fundamentals",
    skillName: "Cybersecurity",
    questions: 20,
    status: "DRAFT",
    updatedAt: "Nov 10, 2026",
  },
];

const ITEMS_PER_PAGE = 5;

const statusStyles: Record<AssessmentStatus, string> = {
  PUBLISHED: "bg-emerald-500/10 text-emerald-600",
  DRAFT: "bg-amber-500/10 text-amber-600",
  ARCHIVED: "bg-gray-500/10 text-gray-500",
};

const statusLabels: Record<AssessmentStatus, string> = {
  PUBLISHED: "Published",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

export default function AssessmentListPage() {
  const [assessments, setAssessments] = useState(initialAssessments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAssessment, setSelectedAssessment] =
    useState<Assessment | null>(null);

  // Statistics
  const totalAssessments = assessments.length;

  const publishedCount = assessments.filter(
    (assessment) => assessment.status === "PUBLISHED",
  ).length;

  const draftCount = assessments.filter(
    (assessment) => assessment.status === "DRAFT",
  ).length;

  // Search & Filter
  const filteredAssessments = useMemo(() => {
    return assessments.filter((assessment) => {
      const matchesSearch =
        assessment.title.toLowerCase().includes(search.toLowerCase()) ||
        assessment.skillName.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" || assessment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [assessments, search, statusFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredAssessments.length / ITEMS_PER_PAGE),
  );

  const paginatedAssessments = filteredAssessments.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  // Reset page when search/filter changes
  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Reset Search & Filter
  const handleReset = () => {
    setSearch("");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  // Navigation placeholders
  const handleCreateAssessment = () => {
    // Navigate to Create Assessment page
  };

  const handleEdit = (id: number) => {
    // Navigate to Edit Assessment page
    console.log("Edit assessment:", id);
  };

  const handlePreview = (id: number) => {
    // Navigate to Preview Assessment page
    console.log("Preview assessment:", id);
  };

  // Delete Assessment
  const handleDelete = (id: number) => {
    setAssessments((prev) =>
      prev.filter((assessment) => assessment.id !== id),
    );
  };

  return (
    <main className="min-h-screen min-w-0 bg-paper p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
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
                  onChange={(e) => handleStatusFilter(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none lg:w-40"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>

              {/* Create Assessment */}
              <button
                type="button"
                onClick={handleCreateAssessment}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent/90"
              >
                <CirclePlus size={17} />
                Create Assessment
              </button>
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
            <table className="w-full min-w-190 text-left">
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
                            ID: ASMT-{String(assessment.id).padStart(4, "0")}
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
                        {assessment.updatedAt}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handlePreview(assessment.id)}
                          title="Preview assessment"
                          className="rounded-lg p-2 text-ink-3 transition-colors hover:bg-accent-soft hover:text-accent-ink"
                        >
                          <Eye size={17} />
                        </button>

                        {assessment.status !== "ARCHIVED" && (
                          <button
                            type="button"
                            onClick={() => handleEdit(assessment.id)}
                            title="Edit assessment"
                            className="rounded-lg p-2 text-ink-3 transition-colors hover:bg-accent-soft hover:text-accent-ink"
                          >
                            <Pencil size={17} />
                          </button>
                        )}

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
          {filteredAssessments.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-sm text-ink-3">
                Showing{" "}
                <span className="font-medium text-ink">
                  {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                </span>
                {" - "}
                <span className="font-medium text-ink">
                  {Math.min(
                    currentPage * ITEMS_PER_PAGE,
                    filteredAssessments.length,
                  )}
                </span>
                {" of "}
                <span className="font-medium text-ink">
                  {filteredAssessments.length}
                </span>{" "}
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
          <div className="w-full max-w-md rounded-2xl border border-line bg-sheet p-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                <Trash2 size={21} />
              </div>

              <button
                type="button"
                onClick={() => setSelectedAssessment(null)}
                className="rounded-lg p-2 text-ink-3 transition-colors hover:bg-paper hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="mt-4">
              <h2 className="text-lg font-bold text-ink">
                Delete Assessment?
              </h2>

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
                onClick={() => {
                  handleDelete(selectedAssessment.id);
                  setSelectedAssessment(null);
                }}
                className="rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-600"
              >
                Delete Assessment
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}