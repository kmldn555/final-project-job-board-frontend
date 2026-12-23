import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { BookmarkX, LoaderCircle, RotateCcw, Search, SearchX } from "lucide-react";
import { useDebounceValue } from "usehooks-ts";
import { UserLayout } from "@/components/layout/UserLayout";
import JobListingCard from "@/components/jobs/JobListingCard";
import Pagination from "@/components/jobs/Pagination";
import { jobCategories } from "@/data/landingMockData";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { toJobCardModel } from "@/lib/jobViewModel";
import {
  SAVED_JOB_SORTS,
  SAVED_JOB_STATUSES,
  type SavedJobSort,
  type SavedJobStatus,
} from "@/types/publicJob";

const SAVED_JOBS_PER_PAGE = 8;
const KEYWORD_DEBOUNCE_MS = 400;

const SAVED_JOB_SORT_OPTIONS: { value: SavedJobSort; label: string }[] = [
  { value: "saved_desc", label: "Terakhir disimpan" },
  { value: "saved_asc", label: "Paling lama disimpan" },
  { value: "deadline_asc", label: "Batas lamaran terdekat" },
  { value: "newest", label: "Lowongan terbaru" },
];

const SAVED_JOB_STATUS_OPTIONS: { value: SavedJobStatus; label: string }[] = [
  { value: "all", label: "Semua status" },
  { value: "open", label: "Masih menerima lamaran" },
  { value: "closed", label: "Sudah ditutup" },
];

const savedJobsParsers = {
  keyword: parseAsString.withDefault(""),
  sort: parseAsStringLiteral(SAVED_JOB_SORTS).withDefault("saved_desc"),
  status: parseAsStringLiteral(SAVED_JOB_STATUSES).withDefault("all"),
  page: parseAsInteger.withDefault(1),
};

function categoryName(id: string): string {
  return jobCategories.find((category) => category.id === id)?.name ?? id;
}

function SavedJobSkeleton() {
  return (
    <div
      className="h-36 animate-pulse rounded-2xl border border-line bg-sheet"
      aria-hidden="true"
    />
  );
}

export default function SavedJobsPage() {
  useDocumentTitle("Saved Jobs | HireHub");

  const [query, setQuery] = useQueryStates(savedJobsParsers, {
    history: "replace",
  });
  const page =
    Number.isFinite(query.page) && query.page >= 1
      ? Math.floor(query.page)
      : 1;
  const keyword = query.keyword.trim();
  const sort = query.sort;
  const status = query.status;

  // Keyword diketik lokal lalu di-debounce agar URL/API tidak berubah
  // pada setiap ketukan tombol.
  const [keywordInput, setKeywordInput] = useState(query.keyword);
  const [debouncedKeyword] = useDebounceValue(keywordInput, KEYWORD_DEBOUNCE_MS);

  useEffect(() => {
    setKeywordInput(query.keyword);
  }, [query.keyword]);

  const keywordRef = useRef(query.keyword);
  keywordRef.current = query.keyword;

  useEffect(() => {
    const nextKeyword = debouncedKeyword.trim();
    if (nextKeyword === keywordRef.current.trim()) return;

    void setQuery({
      keyword: nextKeyword === "" ? null : nextKeyword,
      page: null,
    });
  }, [debouncedKeyword, setQuery]);

  const { data, isLoading, isFetching, isError, refetch } = useSavedJobs({
    page,
    limit: SAVED_JOBS_PER_PAGE,
    keyword,
    status,
    sort,
  });

  const savedJobs = useMemo(() => data?.data ?? [], [data]);
  const totalPages = Math.max(1, data?.meta.totalPages ?? 1);
  const totalItems = data?.meta.totalItems ?? 0;
  const currentPage = Math.min(page, totalPages);
  const hasActiveFilter = keyword !== "" || status !== "all";
  const isDefaultView = !hasActiveFilter && sort === "saved_desc";

  useEffect(() => {
    if (query.page < 1) void setQuery({ page: null });
  }, [query.page, setQuery]);

  // Setelah lowongan dihapus atau filter berubah, halaman aktif bisa
  // melewati total halaman.
  useEffect(() => {
    if (!data || isFetching || page <= totalPages) return;
    void setQuery({ page: totalPages <= 1 ? null : totalPages });
  }, [data, isFetching, page, totalPages, setQuery]);

  const handlePageChange = (nextPage: number) => {
    const bounded = Math.min(Math.max(nextPage, 1), totalPages);
    void setQuery({ page: bounded <= 1 ? null : bounded });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSortChange = (value: SavedJobSort) => {
    void setQuery({
      sort: value === "saved_desc" ? null : value,
      page: null,
    });
  };

  const handleStatusChange = (value: SavedJobStatus) => {
    void setQuery({
      status: value === "all" ? null : value,
      page: null,
    });
  };

  const handleClearFilters = () => {
    setKeywordInput("");
    void setQuery({
      keyword: null,
      status: null,
      sort: null,
      page: null,
    });
  };

  return (
    <UserLayout>
      <div className="mx-auto w-full max-w-4xl">
        <header>
          <p className="text-xs font-bold tracking-[0.2em] text-accent-ink uppercase">
            Saved jobs
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Lowongan tersimpan
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-3">
            Simpan lowongan yang menarik minatmu, lalu lamar saat sudah siap.
            Semua yang kamu simpan tersimpan di akun ini.
          </p>
          {!isLoading && (
            <p className="mt-3 text-sm font-semibold text-ink-2">
              {totalItems} lowongan tersimpan
            </p>
          )}
        </header>

        <div className="mt-6 rounded-2xl border border-line bg-sheet p-4 shadow-sm sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_200px_220px]">
            <label className="flex items-center gap-2.5 rounded-xl border border-line bg-paper px-3 py-2.5 transition focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30 sm:col-span-2 lg:col-span-1">
              <Search className="h-4 w-4 shrink-0 text-ink-3" aria-hidden="true" />
              <span className="sr-only">Cari lowongan tersimpan</span>
              <input
                type="search"
                value={keywordInput}
                onChange={(event) => setKeywordInput(event.target.value)}
                placeholder="Cari posisi atau perusahaan"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
              />
              {isFetching && (
                <LoaderCircle
                  className="h-4 w-4 shrink-0 animate-spin text-ink-3"
                  aria-hidden="true"
                />
              )}
            </label>

            <label className="block text-xs font-semibold tracking-wide text-ink-2 uppercase">
              Status
              <select
                value={status}
                onChange={(event) =>
                  handleStatusChange(event.target.value as SavedJobStatus)
                }
                className="mt-1.5 w-full cursor-pointer rounded-xl border border-line bg-paper px-3 py-2 text-sm font-normal normal-case tracking-normal text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30"
              >
                {SAVED_JOB_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold tracking-wide text-ink-2 uppercase">
              Urutkan
              <select
                value={sort}
                onChange={(event) =>
                  handleSortChange(event.target.value as SavedJobSort)
                }
                className="mt-1.5 w-full cursor-pointer rounded-xl border border-line bg-paper px-3 py-2 text-sm font-normal normal-case tracking-normal text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30"
              >
                {SAVED_JOB_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {!isDefaultView && (
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
              <p className="text-xs text-ink-3">
                Filter dan urutan diproses di server.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-accent-ink underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset filter
              </button>
            </div>
          )}
        </div>

        <div className="mt-8">
          {isError ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-14 text-center">
              <SearchX className="h-10 w-10 text-ink-3" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold text-ink">
                Gagal memuat lowongan tersimpan
              </h2>
              <p className="mt-2 max-w-sm text-sm text-ink-3">
                Periksa koneksi internetmu lalu coba lagi.
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Coba lagi
              </button>
            </div>
          ) : isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }, (_, index) => (
                <SavedJobSkeleton key={index} />
              ))}
            </div>
          ) : savedJobs.length > 0 ? (
            <>
              <div
                className={`space-y-4 transition-opacity ${
                  isFetching ? "opacity-60" : "opacity-100"
                }`}
              >
                {savedJobs.map((job) => (
                  <div key={job.id}>
                    {!job.isOpen && (
                      <p className="mb-2 inline-flex rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                        Lowongan ini sudah ditutup
                      </p>
                    )}
                    <JobListingCard
                      job={toJobCardModel(job)}
                      categoryName={categoryName(job.category)}
                      distanceKm={job.distanceKm}
                    />
                  </div>
                ))}
              </div>

              {isFetching && (
                <p className="mt-4 flex items-center gap-2 text-sm text-ink-3">
                  <LoaderCircle
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Memperbarui daftar...
                </p>
              )}

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          ) : totalItems === 0 && hasActiveFilter ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-16 text-center">
              <SearchX className="h-10 w-10 text-ink-3" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold text-ink">
                Tidak ada lowongan tersimpan yang cocok
              </h2>
              <p className="mt-2 max-w-sm text-sm text-ink-3">
                Coba kata kunci lain atau ubah filter status.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset filter
              </button>
            </div>
          ) : totalItems === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-16 text-center">
              <BookmarkX className="h-10 w-10 text-ink-3" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold text-ink">
                Belum ada lowongan tersimpan
              </h2>
              <p className="mt-2 max-w-sm text-sm text-ink-3">
                Tekan tombol simpan pada kartu lowongan untuk menyimpannya di
                sini.
              </p>
              <Link
                to="/jobs"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent hover:text-ink"
              >
                Cari lowongan
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </UserLayout>
  );
}
