import { useState } from "react";

import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileQuestion,
  History,
  RotateCcw,
  Search,
} from "lucide-react";
import { useUserAssessments } from "@/skill_assessment/hooks/user/useSkillAssessment";
import { useNavigate } from "react-router";

const PAGE_SIZE = 9;

export default function AssessmentListingPage() {
  const navigate = useNavigate();

  // State Pencarian
  const [searchQuery, setSearchQuery] = useState("");

  // State Filter Keahlian
  const [selectedSkill, setSelectedSkill] = useState("");

  // State Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Mengambil Data Assessment dari API
  const { data, isPending, isError, error, refetch } = useUserAssessments({
    page: currentPage,
    take: PAGE_SIZE,
    search: searchQuery.trim() || undefined,
    skillName: selectedSkill || undefined,
  });

  // Data dari Backend
  const assessments = data?.assessments ?? [];
  const skills = data?.skills ?? [];

  // Informasi Pagination dari Backend
  const totalItems = data?.pagination.totalItems ?? 0;
  const totalPages = data?.pagination.totalPages ?? 0;
  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const endIndex = Math.min(currentPage * PAGE_SIZE, totalItems);

  // Atur Ulang Pencarian dan Filter
  const handleReset = () => {
    setSearchQuery("");
    setSelectedSkill("");
    setCurrentPage(1);
  };

  // Handler Pencarian
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  // Handler Filter Keahlian
  const handleSkillChange = (value: string) => {
    setSelectedSkill(value);
    setCurrentPage(1);
  };

  // Handler Pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Kondisi Tampilan Kosong
  const hasNoPublishedAssessments =
    !searchQuery.trim() && !selectedSkill && totalItems === 0;

  const hasNoSearchResults =
    (Boolean(searchQuery.trim()) || Boolean(selectedSkill)) && totalItems === 0;

  return (
    <main className="min-h-screen w-full min-w-0 bg-paper p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        {/* HEADER */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Uji Kompetensi
            </h1>

            <p className="mt-1 text-sm text-ink-3">
              Uji kemampuan Anda dan raih sertifikat kompetensi.
            </p>
          </div>

          {/* Tombol Navigasi */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/assessment-history")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-4 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent-ink"
            >
              <History size={17} />
              Riwayat Saya
            </button>

            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-4 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent-ink"
            >
              <Award size={17} />
              Sertifikat Saya
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-3">
            {/* Pencarian */}
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-sheet px-3.5 py-3 transition-colors focus-within:border-accent">
              <Search size={18} className="shrink-0 text-ink-3" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Cari nama ujian atau keahlian..."
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
              />

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-ink-3 transition-colors hover:text-accent-ink"
              >
                <RotateCcw size={14} />
                Atur Ulang
              </button>
            </div>

            {/* Filter Keahlian */}
            <div className="flex shrink-0 items-center gap-3 rounded-xl border border-line bg-sheet px-3.5 py-3">
              <label
                htmlFor="skill-filter"
                className="shrink-0 text-xs font-medium text-ink-3"
              >
                Keahlian
              </label>

              <select
                id="skill-filter"
                value={selectedSkill}
                onChange={(e) => handleSkillChange(e.target.value)}
                className="min-w-0 cursor-pointer bg-transparent text-sm font-medium text-ink outline-none"
              >
                <option value="">Semua Keahlian</option>

                {skills.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* ==========================
            DAFTAR UJI KOMPETENSI
        ========================== */}

        <section className="rounded-2xl border border-line bg-sheet p-4 shadow-card sm:p-6">
          {isPending ? (
            <div className="flex items-center justify-center py-16">
              <p className="text-sm text-ink-3">Memuat daftar ujian...</p>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <h3 className="text-lg font-bold text-ink">Gagal Memuat Ujian</h3>

              <p className="mt-2 text-sm text-ink-3">
                {error instanceof Error
                  ? error.message
                  : "Terjadi kesalahan saat mengambil daftar ujian."}
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-6 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-accent/90"
              >
                Coba Lagi
              </button>
            </div>
          ) : hasNoPublishedAssessments ? (
            /* Belum Ada Ujian */
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-accent-soft">
                <Award size={30} className="text-accent-ink" />
              </div>

              <h3 className="text-lg font-bold text-ink">
                Belum Ada Ujian Tersedia
              </h3>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-3">
                Saat ini belum ada ujian kompetensi yang tersedia. Silakan
                periksa kembali nanti.
              </p>
            </div>
          ) : hasNoSearchResults ? (
            /* Hasil Pencarian Kosong */
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-accent-soft">
                <Search size={30} className="text-accent-ink" />
              </div>

              <h3 className="text-lg font-bold text-ink">
                Ujian Tidak Ditemukan
              </h3>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-3">
                Tidak ditemukan ujian yang sesuai dengan pencarian Anda. Silakan
                ubah kata kunci atau filter keahlian.
              </p>

              <button
                type="button"
                onClick={handleReset}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-accent/90"
              >
                <RotateCcw size={16} />
                Atur Ulang Filter
              </button>
            </div>
          ) : (
            <>
              {/* Daftar Kartu Ujian */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {assessments.map((assessment) => (
                  <div
                    key={assessment.id}
                    className="flex h-full flex-col rounded-xl border border-line bg-sheet p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-accent/50 hover:shadow-md"
                  >
                    {/* Informasi Ujian */}
                    <div className="flex items-center gap-3">
                      {/* Ikon Lencana */}
                      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-accent-soft">
                        {assessment.badgeIconUrl ? (
                          <img
                            src={assessment.badgeIconUrl}
                            alt={`Lencana ${assessment.title}`}
                            className="size-full object-contain"
                          />
                        ) : (
                          <Award size={25} className="text-accent-ink" />
                        )}
                      </div>

                      {/* Judul Ujian */}
                      <h3 className="line-clamp-2 min-w-0 text-sm font-bold leading-snug text-ink sm:text-base">
                        {assessment.title}
                      </h3>
                    </div>

                    {/* Label Keahlian */}
                    <div className="mt-4">
                      <span className="inline-flex max-w-full truncate rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-ink">
                        {assessment.skillName}
                      </span>
                    </div>

                    {/* Detail Ujian */}
                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-2">
                      <div className="inline-flex items-center gap-1.5">
                        <FileQuestion
                          size={15}
                          className="shrink-0 text-ink-3"
                        />
                        <span>25 Soal</span>
                      </div>

                      <div className="inline-flex items-center gap-1.5">
                        <Clock3 size={15} className="shrink-0 text-ink-3" />
                        <span>30 Menit</span>
                      </div>
                    </div>

                    {/* Tombol Lihat Detail */}
                    <div className="mt-auto pt-6">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/assessment-detail/${assessment.id}`)
                        }
                        className="flex w-full items-center justify-end gap-2 border-t border-line pt-4 text-sm font-semibold text-accent-ink transition-colors hover:text-ink"
                      >
                        <span>Lihat Detail</span>
                        <ArrowRight
                          size={16}
                          className="transition-transform duration-200"
                        />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* PAGINATION */}

              {totalPages > 0 && (
                <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                  {/* Informasi Pagination */}
                  <div className="text-xs text-ink-3 sm:text-sm">
                    Menampilkan{" "}
                    <span className="font-semibold text-ink">
                      {startIndex}-{endIndex}
                    </span>{" "}
                    dari{" "}
                    <span className="font-semibold text-ink">{totalItems}</span>{" "}
                    ujian
                    <span className="ml-2">
                      (Halaman {currentPage} dari {totalPages})
                    </span>
                  </div>

                  {/* Kontrol Pagination */}
                  <div className="flex items-center gap-1">
                    {/* Sebelumnya */}
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => handlePageChange(currentPage - 1)}
                      aria-label="Halaman sebelumnya"
                      className="flex size-9 items-center justify-center rounded-lg border border-line text-ink-2 transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={17} />
                    </button>

                    {/* Nomor Halaman */}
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
                        className={`flex size-9 items-center justify-center rounded-lg border text-sm font-semibold transition-colors ${
                          currentPage === page
                            ? "border-accent bg-accent text-ink"
                            : "border-line text-ink-2 hover:bg-accent-soft"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    {/* Berikutnya */}
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => handlePageChange(currentPage + 1)}
                      aria-label="Halaman berikutnya"
                      className="flex size-9 items-center justify-center rounded-lg border border-line text-ink-2 transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
