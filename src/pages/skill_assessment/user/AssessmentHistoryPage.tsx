import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleX,
  ClipboardList,
  Code2,
  Database,
  Eye,
  FileCode2,
  Layers,
  Search,
  Server,
  Smartphone,
} from "lucide-react";
import { useMemo, useState } from "react";

// ==============================
// TYPES
// ==============================

type AttemptStatus = "IN_PROGRESS" | "SUBMITTED";

type AssessmentHistoryItem = {
  id: number;
  title: string;
  skillName: string;
  icon: React.ElementType;
  status: AttemptStatus;
  score: number | null;
  isPassed: boolean | null;
  startedAt: string;
  submittedAt: string | null;
};

// ==============================
// CONSTANTS
// ==============================

const PAGE_SIZE = 9;

const STATUS_OPTIONS = [
  { value: "ALL", label: "Semua Status" },
  { value: "PASSED", label: "Lulus" },
  { value: "FAILED", label: "Tidak Lulus" },
  { value: "IN_PROGRESS", label: "Sedang Dikerjakan" },
];

// ==============================
// MOCK DATA
// ==============================

const mockHistory: AssessmentHistoryItem[] = [
  {
    id: 1,
    title: "React & TypeScript Assessment",
    skillName: "Frontend Development",
    icon: Code2,
    status: "SUBMITTED",
    score: 88,
    isPassed: true,
    startedAt: "2026-11-24T10:00:00",
    submittedAt: "2026-11-24T10:24:00",
  },
  {
    id: 2,
    title: "SQL Database Assessment",
    skillName: "Database Management",
    icon: Database,
    status: "IN_PROGRESS",
    score: null,
    isPassed: null,
    startedAt: "2026-11-26T09:00:00",
    submittedAt: null,
  },
  {
    id: 3,
    title: "Node.js Backend Assessment",
    skillName: "Backend Development",
    icon: Server,
    status: "SUBMITTED",
    score: 92,
    isPassed: true,
    startedAt: "2026-11-22T13:00:00",
    submittedAt: "2026-11-22T13:25:00",
  },
  {
    id: 4,
    title: "JavaScript Fundamentals",
    skillName: "JavaScript",
    icon: FileCode2,
    status: "SUBMITTED",
    score: 68,
    isPassed: false,
    startedAt: "2026-11-20T10:00:00",
    submittedAt: "2026-11-20T10:27:00",
  },
  {
    id: 5,
    title: "UI/UX Design Assessment",
    skillName: "UI/UX Design",
    icon: Layers,
    status: "SUBMITTED",
    score: 84,
    isPassed: true,
    startedAt: "2026-11-19T14:00:00",
    submittedAt: "2026-11-19T14:23:00",
  },
  {
    id: 6,
    title: "Mobile Development Assessment",
    skillName: "Mobile Development",
    icon: Smartphone,
    status: "SUBMITTED",
    score: 72,
    isPassed: false,
    startedAt: "2026-11-18T09:00:00",
    submittedAt: "2026-11-18T09:28:00",
  },
  {
    id: 7,
    title: "HTML & CSS Fundamentals",
    skillName: "Frontend Development",
    icon: Code2,
    status: "SUBMITTED",
    score: 96,
    isPassed: true,
    startedAt: "2026-11-17T10:00:00",
    submittedAt: "2026-11-17T10:20:00",
  },
  {
    id: 8,
    title: "REST API Development",
    skillName: "Backend Development",
    icon: Server,
    status: "SUBMITTED",
    score: 76,
    isPassed: true,
    startedAt: "2026-11-16T13:00:00",
    submittedAt: "2026-11-16T13:26:00",
  },
  {
    id: 9,
    title: "Advanced SQL Assessment",
    skillName: "Database Management",
    icon: Database,
    status: "SUBMITTED",
    score: 64,
    isPassed: false,
    startedAt: "2026-11-15T09:00:00",
    submittedAt: "2026-11-15T09:29:00",
  },
  {
    id: 10,
    title: "Software Engineering Basics",
    skillName: "Software Engineering",
    icon: BookOpen,
    status: "SUBMITTED",
    score: 88,
    isPassed: true,
    startedAt: "2026-11-14T10:00:00",
    submittedAt: "2026-11-14T10:22:00",
  },
  {
    id: 11,
    title: "Database Design Assessment",
    skillName: "Database Management",
    icon: Database,
    status: "IN_PROGRESS",
    score: null,
    isPassed: null,
    startedAt: "2026-11-27T08:00:00",
    submittedAt: null,
  },
  {
    id: 12,
    title: "Programming Fundamentals",
    skillName: "Programming",
    icon: Code2,
    status: "SUBMITTED",
    score: 80,
    isPassed: true,
    startedAt: "2026-11-12T10:00:00",
    submittedAt: "2026-11-12T10:25:00",
  },
];

// ==============================
// HELPERS
// ==============================

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat("id-ID", {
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
  IN_PROGRESS: "Sedang Dikerjakan",
  PASSED: "Lulus",
  FAILED: "Tidak Lulus",
};
// ==============================
// COMPONENT
// ==============================

export default function AssessmentHistory() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  // ==============================
  // FILTER & SEARCH
  // ==============================

  const filteredHistory = useMemo(() => {
    return mockHistory.filter((item) => {
      const searchMatch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.skillName.toLowerCase().includes(search.toLowerCase());

      let statusMatch = true;

      if (statusFilter === "PASSED") {
        statusMatch = item.status === "SUBMITTED" && item.isPassed === true;
      } else if (statusFilter === "FAILED") {
        statusMatch = item.status === "SUBMITTED" && item.isPassed === false;
      } else if (statusFilter === "IN_PROGRESS") {
        statusMatch = item.status === "IN_PROGRESS";
      }

      return searchMatch && statusMatch;
    });
  }, [search, statusFilter]);

  // ==============================
  // SUMMARY
  // ==============================

  const submittedHistory = mockHistory.filter(
    (item) => item.status === "SUBMITTED",
  );

  const totalAttempts = submittedHistory.length;

  const passedAttempts = submittedHistory.filter(
    (item) => item.isPassed === true,
  ).length;

  const failedAttempts = submittedHistory.filter(
    (item) => item.isPassed === false,
  ).length;

  // ==============================
  // PAGINATION
  // ==============================

  const totalItems = filteredHistory.length;
  const totalPages = Math.ceil(totalItems / PAGE_SIZE);

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const paginatedHistory = filteredHistory.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: string) => {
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

  // ==============================
  // RENDER
  // ==============================

  return (
    <main className="min-h-screen min-w-0 bg-[#f4f7fb] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* PAGE HEADER */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#0b1f3a]">
              Riwayat Uji Kompetensi
            </h1>
            <p className="mt-1 text-sm text-[#0b1f3a]-3">
              Lihat hasil uji kompetensi yang pernah Anda kerjakan.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#dbe4ee] bg-[#ffffff] px-4 py-3 text-sm font-semibold text-[#0b1f3a] transition-colors hover:bg-[#f5b301]-soft"
          >
            <ArrowLeft size={17} />
            Kembali ke Uji Kompetensi
          </button>
        </section>

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Total Ujian */}
          <div className="rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5b301]-soft text-[#8a5a00]">
                <ClipboardList size={23} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-[#0b1f3a]-3">Total Ujian</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[#0b1f3a]">
                  {totalAttempts}
                </p>
              </div>
            </div>
          </div>

          {/* Lulus */}
          <div className="rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <BadgeCheck size={23} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-[#0b1f3a]-3">Lulus</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[#0b1f3a]">
                  {passedAttempts}
                </p>
              </div>
            </div>
          </div>

          {/* Tidak Lulus */}
          <div className="rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
                <CircleX size={23} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-[#0b1f3a]-3">Tidak Lulus</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[#0b1f3a]">
                  {failedAttempts}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* TOOLBAR */}
        <section className="rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#dbe4ee] bg-[#ffffff] px-3.5 py-3 transition-colors focus-within:border-accent">
              <Search size={18} className="shrink-0 text-[#0b1f3a]-3" />

              <input
                type="text"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Cari nama ujian atau keahlian..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[#0b1f3a] outline-none placeholder:text-[#0b1f3a]-3"
              />

              <button
                type="button"
                onClick={handleReset}
                className="shrink-0 text-xs font-medium text-[#0b1f3a]-3 transition-colors hover:text-[#8a5a00]"
              >
                Atur Ulang
              </button>
            </div>

            {/* Status Filter */}
            <div className="flex shrink-0 items-center gap-3 rounded-xl border border-[#dbe4ee] bg-[#ffffff] px-3.5 py-2.5">
              <label
                htmlFor="status"
                className="shrink-0 text-xs font-medium text-[#0b1f3a]-3"
              >
                Status
              </label>

              <select
                id="status"
                value={statusFilter}
                onChange={(e) => handleStatusFilter(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm font-medium text-[#0b1f3a] outline-none lg:w-40"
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
        {mockHistory.length === 0 ? (
          /* EMPTY STATE: BELUM ADA RIWAYAT */
          <section className="flex flex-col items-center justify-center rounded-2xl border border-[#dbe4ee] bg-[#ffffff] px-5 py-16 text-center shadow-card">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f5b301]-soft">
              <ClipboardList size={30} className="text-[#8a5a00]" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-[#0b1f3a]">
              Belum Ada Riwayat Uji Kompetensi
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#0b1f3a]-3">
              Anda belum pernah mengerjakan uji kompetensi. Mulai ujian pertama
              Anda sekarang!
            </p>

            <button
              type="button"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#f5b301] px-5 py-3 text-sm font-semibold text-[#0b1f3a] transition-colors hover:bg-[#f5b301]/90"
            >
              Lihat Daftar Ujian
              <ArrowRight size={17} />
            </button>
          </section>
        ) : totalItems === 0 ? (
          /* EMPTY STATE: SEARCH / FILTER */
          <section className="flex flex-col items-center justify-center rounded-2xl border border-[#dbe4ee] bg-[#ffffff] px-5 py-16 text-center shadow-card">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f5b301]-soft">
              <Search size={30} className="text-[#8a5a00]" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-[#0b1f3a]">
              Riwayat Tidak Ditemukan
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#0b1f3a]-3">
              Tidak ada riwayat yang sesuai dengan pencarian atau filter Anda.
            </p>
          </section>
        ) : (
          /* HISTORY TABLE */
          <>
            <section className="overflow-hidden rounded-2xl border border-[#dbe4ee] bg-[#ffffff] shadow-card">
              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="border-b border-[#dbe4ee] bg-[#f4f7fb]">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-[#0b1f3a]-3">
                      <th className="px-5 py-4">Assessment</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Nilai</th>
                      <th className="px-5 py-4">Tanggal</th>
                      <th className="px-5 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-line">
                    {paginatedHistory.map((item) => {
                      const Icon = item.icon;
                      const isInProgress = item.status === "IN_PROGRESS";

                      return (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-[#f5b301]-soft/30"
                        >
                          {/* ASSESSMENT */}
                          <td className="px-5 py-4">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f5b301]-soft">
                                <Icon size={20} className="text-[#8a5a00]" />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#0b1f3a]">
                                  {item.title}
                                </p>
                                <p className="mt-1 text-xs text-[#0b1f3a]-3">
                                  {item.skillName}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* STATUS */}
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                                statusStyles[
                                  isInProgress
                                    ? "IN_PROGRESS"
                                    : item.isPassed
                                      ? "PASSED"
                                      : "FAILED"
                                ]
                              }`}
                            >
                              <span className="size-1.5 rounded-full bg-current" />
                              {
                                statusLabels[
                                  isInProgress
                                    ? "IN_PROGRESS"
                                    : item.isPassed
                                      ? "PASSED"
                                      : "FAILED"
                                ]
                              }
                            </span>
                          </td>

                          {/* SCORE */}
                          <td className="px-5 py-4">
                            {isInProgress ? (
                              <span className="text-sm text-[#0b1f3a]-3">-</span>
                            ) : (
                              <span className="text-sm font-bold text-[#0b1f3a]">
                                {item.score}/100
                              </span>
                            )}
                          </td>

                          {/* DATE */}
                          <td className="px-5 py-4">
                            <div>
                              <p className="text-sm font-medium text-[#0b1f3a]">
                                {formatDate(
                                  isInProgress
                                    ? item.startedAt
                                    : item.submittedAt!,
                                )}
                              </p>
                              <p className="mt-1 text-xs text-[#0b1f3a]-3">
                                {isInProgress
                                  ? "Tanggal Mulai"
                                  : "Tanggal Selesai"}
                              </p>
                            </div>
                          </td>

                          {/* ACTION */}
                          <td className="px-5 py-4 text-right">
                            {isInProgress ? (
                              <button
                                type="button"
                                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#f5b301] px-3.5 py-2.5 text-xs font-semibold text-[#0b1f3a] transition-colors hover:bg-[#f5b301]/90"
                              >
                                Lanjutkan Ujian
                                <ArrowRight size={15} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#dbe4ee] px-3.5 py-2.5 text-xs font-semibold text-[#0b1f3a] transition-colors hover:bg-[#f5b301]-soft"
                              >
                                <Eye size={15} />
                                Lihat Hasil
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalItems > 0 && (
                <div className="flex flex-col gap-3 border-t border-[#dbe4ee] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  {/* Pagination Information */}
                  <p className="text-sm text-[#0b1f3a]-3">
                    Menampilkan{" "}
                    <span className="font-medium text-[#0b1f3a]">
                      {startIndex + 1}
                    </span>
                    {" - "}
                    <span className="font-medium text-[#0b1f3a]">
                      {Math.min(currentPage * PAGE_SIZE, totalItems)}
                    </span>
                    {" dari "}
                    <span className="font-medium text-[#0b1f3a]">
                      {totalItems}
                    </span>{" "}
                    riwayat
                  </p>

                  {/* Pagination Controls */}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => handlePageChange(currentPage - 1)}
                      aria-label="Halaman sebelumnya"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dbe4ee] text-[#0b1f3a]-2 transition-colors hover:bg-[#f4f7fb] disabled:cursor-not-allowed disabled:opacity-40"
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
                        onClick={() => handlePageChange(page)}
                        aria-current={currentPage === page ? "page" : undefined}
                        aria-label={`Halaman ${page}`}
                        className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors ${
                          currentPage === page
                            ? "bg-[#f5b301] text-[#0b1f3a]"
                            : "text-[#0b1f3a]-2 hover:bg-[#f4f7fb]"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => handlePageChange(currentPage + 1)}
                      aria-label="Halaman berikutnya"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dbe4ee] text-[#0b1f3a]-2 transition-colors hover:bg-[#f4f7fb] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
