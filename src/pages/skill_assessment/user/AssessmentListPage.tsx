import { useMemo, useState } from "react";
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

// ==============================
// DATA SIMULASI
// ==============================

type Assessment = {
  id: string;
  title: string;
  skillName: string;
  badgeIconUrl: string;
  questionsCount: number;
};

const assessmentData: Assessment[] = [
  {
    id: "1",
    title: "React Fundamentals",
    skillName: "Frontend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "2",
    title: "JavaScript Essentials",
    skillName: "JavaScript",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "3",
    title: "TypeScript Fundamentals",
    skillName: "TypeScript",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "4",
    title: "Node.js Fundamentals",
    skillName: "Backend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "5",
    title: "SQL Fundamentals",
    skillName: "Database",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "6",
    title: "CSS Layout Mastery",
    skillName: "Frontend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "7",
    title: "REST API Development",
    skillName: "Backend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "8",
    title: "Git and GitHub",
    skillName: "Version Control",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "9",
    title: "HTML Fundamentals",
    skillName: "Frontend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "10",
    title: "Express.js Essentials",
    skillName: "Backend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "11",
    title: "PostgreSQL Fundamentals",
    skillName: "Database",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "12",
    title: "Advanced JavaScript",
    skillName: "JavaScript",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "13",
    title: "Responsive Web Design",
    skillName: "Frontend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "14",
    title: "Prisma ORM",
    skillName: "Database",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "15",
    title: "React Hooks",
    skillName: "React",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "16",
    title: "Web Accessibility",
    skillName: "Frontend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "17",
    title: "Database Design",
    skillName: "Database",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "18",
    title: "Authentication with JWT",
    skillName: "Backend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "19",
    title: "Tailwind CSS",
    skillName: "Frontend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "20",
    title: "TypeScript Advanced",
    skillName: "TypeScript",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "21",
    title: "JavaScript Async Programming",
    skillName: "JavaScript",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "22",
    title: "API Security",
    skillName: "Backend Development",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "23",
    title: "Git Workflow",
    skillName: "Version Control",
    badgeIconUrl: "",
    questionsCount: 25,
  },
  {
    id: "24",
    title: "React State Management",
    skillName: "React",
    badgeIconUrl: "",
    questionsCount: 25,
  },
];

const PAGE_SIZE = 9;

// ==============================
// HALAMAN UTAMA
// ==============================

export default function AssessmentListingPage() {
  // State Pencarian
  const [searchQuery, setSearchQuery] = useState("");

  // State Filter Keahlian
  const [selectedSkill, setSelectedSkill] = useState("Semua Keahlian");

  // State Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Mendapatkan Daftar Keahlian Unik
  const skills = useMemo(() => {
    return [
      ...new Set(assessmentData.map((assessment) => assessment.skillName)),
    ].sort();
  }, []);

  // Filter Assessment
  const filteredAssessments = useMemo(() => {
    return assessmentData.filter((assessment) => {
      const normalizedSearch = searchQuery.trim().toLowerCase();

      const matchesSearch =
        assessment.title.toLowerCase().includes(normalizedSearch) ||
        assessment.skillName.toLowerCase().includes(normalizedSearch);

      const matchesSkill =
        selectedSkill === "Semua Keahlian" ||
        assessment.skillName === selectedSkill;

      return matchesSearch && matchesSkill;
    });
  }, [searchQuery, selectedSkill]);

  // Perhitungan Pagination
  const totalItems = filteredAssessments.length;

  const totalPages = Math.ceil(totalItems / PAGE_SIZE);

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const paginatedAssessments = filteredAssessments.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  // Atur Ulang Pencarian dan Filter
  const handleReset = () => {
    setSearchQuery("");
    setSelectedSkill("Semua Keahlian");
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
  const hasNoPublishedAssessments = assessmentData.length === 0;

  const hasNoSearchResults =
    !hasNoPublishedAssessments && filteredAssessments.length === 0;

  // ==============================
  // TAMPILAN
  // ==============================

  return (
    <main className="min-h-screen min-w-0 bg-[#f4f7fb] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* HEADER */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0b1f3a]">
              Uji Kompetensi
            </h1>

            <p className="mt-1 text-sm text-[#526a85]">
              Uji kemampuan Anda dan raih sertifikat kompetensi.
            </p>
          </div>

          {/* Tombol Navigasi */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dbe4ee] bg-[#ffffff] px-4 py-2.5 text-sm font-semibold text-[#1b3a5c] transition-colors hover:border-accent hover:bg-[#fff5d6] hover:text-[#8a5a00]"
            >
              <History size={17} />
              Riwayat Saya
            </button>

            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dbe4ee] bg-[#ffffff] px-4 py-2.5 text-sm font-semibold text-[#1b3a5c] transition-colors hover:border-accent hover:bg-[#fff5d6] hover:text-[#8a5a00]"
            >
              <Award size={17} />
              Sertifikat Saya
            </button>
          </div>
        </section>

        {/* ==========================
            PENCARIAN & FILTER
        ========================== */}
        <section className="rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-3">
            {/* Pencarian */}
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#dbe4ee] bg-[#ffffff] px-3.5 py-3 transition-colors focus-within:border-accent">
              <Search size={18} className="shrink-0 text-[#526a85]" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Cari nama ujian atau keahlian..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[#0b1f3a] outline-none placeholder:text-[#526a85]"
              />

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#526a85] transition-colors hover:text-[#8a5a00]"
              >
                <RotateCcw size={14} />
                Atur Ulang
              </button>
            </div>

            {/* Filter Keahlian */}
            <div className="flex shrink-0 items-center gap-3 rounded-xl border border-[#dbe4ee] bg-[#ffffff] px-3.5 py-3">
              <label
                htmlFor="skill-filter"
                className="shrink-0 text-xs font-medium text-[#526a85]"
              >
                Keahlian
              </label>

              <select
                id="skill-filter"
                value={selectedSkill}
                onChange={(e) => handleSkillChange(e.target.value)}
                className="min-w-0 cursor-pointer bg-transparent text-sm font-medium text-[#0b1f3a] outline-none"
              >
                <option value="Semua Keahlian">Semua Keahlian</option>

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

        <section className="rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-4 shadow-card sm:p-6">
          {hasNoPublishedAssessments ? (
            /* Belum Ada Ujian */
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-[#fff5d6]">
                <Award size={30} className="text-[#8a5a00]" />
              </div>

              <h3 className="text-lg font-bold text-[#0b1f3a]">
                Belum Ada Ujian Tersedia
              </h3>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#526a85]">
                Saat ini belum ada ujian kompetensi yang tersedia. Silakan
                periksa kembali nanti.
              </p>
            </div>
          ) : hasNoSearchResults ? (
            /* Hasil Pencarian Kosong */
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-[#fff5d6]">
                <Search size={30} className="text-[#8a5a00]" />
              </div>

              <h3 className="text-lg font-bold text-[#0b1f3a]">
                Ujian Tidak Ditemukan
              </h3>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#526a85]">
                Tidak ditemukan ujian yang sesuai dengan pencarian Anda. Silakan
                ubah kata kunci atau filter keahlian.
              </p>

              <button
                type="button"
                onClick={handleReset}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#f5b301] px-4 py-2.5 text-sm font-semibold text-[#0b1f3a] transition-colors hover:bg-[#f5b301]/90"
              >
                <RotateCcw size={16} />
                Atur Ulang Filter
              </button>
            </div>
          ) : (
            <>
              {/* Daftar Kartu Ujian */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedAssessments.map((assessment) => (
                  <div
                    key={assessment.id}
                    className="flex h-full flex-col rounded-xl border border-[#dbe4ee] bg-[#ffffff] p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-accent/50 hover:shadow-md"
                  >
                    {/* Informasi Ujian */}
                    <div className="flex items-center gap-3">
                      {/* Ikon Lencana */}
                      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#fff5d6]">
                        {assessment.badgeIconUrl ? (
                          <img
                            src={assessment.badgeIconUrl}
                            alt={`Lencana ${assessment.title}`}
                            className="size-full object-contain"
                          />
                        ) : (
                          <Award size={25} className="text-[#8a5a00]" />
                        )}
                      </div>

                      {/* Judul Ujian */}
                      <h3 className="line-clamp-2 min-w-0 text-sm font-bold leading-snug text-[#0b1f3a] sm:text-base">
                        {assessment.title}
                      </h3>
                    </div>

                    {/* Label Keahlian */}
                    <div className="mt-4">
                      <span className="inline-flex max-w-full truncate rounded-full bg-[#fff5d6] px-3 py-1.5 text-xs font-semibold text-[#8a5a00]">
                        {assessment.skillName}
                      </span>
                    </div>

                    {/* Detail Ujian */}
                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#1b3a5c]">
                      <div className="inline-flex items-center gap-1.5">
                        <FileQuestion
                          size={15}
                          className="shrink-0 text-[#526a85]"
                        />
                        <span>{assessment.questionsCount} Soal</span>
                      </div>

                      <div className="inline-flex items-center gap-1.5">
                        <Clock3 size={15} className="shrink-0 text-[#526a85]" />
                        <span>30 Menit</span>
                      </div>
                    </div>

                    {/* Tombol Lihat Detail */}
                    <div className="mt-auto pt-6">
                      <button
                        type="button"
                        className="flex w-full items-center justify-end gap-2 border-t border-[#dbe4ee] pt-4 text-sm font-semibold text-[#8a5a00] transition-colors hover:text-[#0b1f3a]"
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
                <div className="mt-6 flex flex-col gap-4 border-t border-[#dbe4ee] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  {/* Informasi Pagination */}
                  <div className="text-xs text-[#526a85] sm:text-sm">
                    Menampilkan{" "}
                    <span className="font-semibold text-[#0b1f3a]">
                      {startIndex + 1}-
                      {Math.min(currentPage * PAGE_SIZE, totalItems)}
                    </span>{" "}
                    dari{" "}
                    <span className="font-semibold text-[#0b1f3a]">{totalItems}</span>{" "}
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
                      className="flex size-9 items-center justify-center rounded-lg border border-[#dbe4ee] text-[#1b3a5c] transition-colors hover:bg-[#fff5d6] disabled:cursor-not-allowed disabled:opacity-40"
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
                            ? "border-accent bg-[#f5b301] text-[#0b1f3a]"
                            : "border-[#dbe4ee] text-[#1b3a5c] hover:bg-[#fff5d6]"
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
                      className="flex size-9 items-center justify-center rounded-lg border border-[#dbe4ee] text-[#1b3a5c] transition-colors hover:bg-[#fff5d6] disabled:cursor-not-allowed disabled:opacity-40"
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
