import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import DOMPurify from "dompurify";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  Globe,
  Mail,
  MapPin,
  MessageSquareQuote,
  Phone,
  RotateCcw,
  Search,
  SearchX,
  Star,
} from "lucide-react";
import { useDebounceValue } from "usehooks-ts";
import JobListingCard from "../components/jobs/JobListingCard";
import Pagination from "../components/jobs/Pagination";
import { jobCategories } from "../data/landingMockData";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePublicCompany } from "../hooks/usePublicCompanies";
import { usePublicJobs } from "../hooks/usePublicJobs";
import { companyInitials, toJobCardModel } from "../lib/jobViewModel";

const OPEN_JOBS_LIMIT = 6;
const KEYWORD_DEBOUNCE_MS = 400;

type CompanyTab = "jobs" | "about";
type JobSort = "newest" | "oldest";

const RATING_CRITERIA: {
  key: "culture" | "workLife" | "facilities" | "career";
  label: string;
}[] = [
  { key: "culture", label: "Budaya kerja" },
  { key: "workLife", label: "Work-life balance" },
  { key: "facilities", label: "Fasilitas" },
  { key: "career", label: "Pengembangan karier" },
];

function categoryLabel(id: string): string {
  return jobCategories.find((category) => category.id === id)?.name ?? id;
}

function RatingBar({ value }: { value: number | null }) {
  const percentage = value === null ? 0 : Math.round((value / 5) * 100);

  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-paper">
      <div
        className="h-full rounded-full bg-accent"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export default function CompanyDetailPage() {
  const { slug } = useParams();

  const [activeTab, setActiveTab] = useState<CompanyTab>("jobs");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<JobSort>("newest");
  const [keywordInput, setKeywordInput] = useState("");
  const [debouncedKeyword] = useDebounceValue(
    keywordInput,
    KEYWORD_DEBOUNCE_MS,
  );
  const keyword = debouncedKeyword.trim();

  const {
    data: companyData,
    isLoading: isCompanyLoading,
    isError: isCompanyError,
    refetch: refetchCompany,
  } = usePublicCompany(slug);

  const {
    data: jobsData,
    isLoading: isJobsLoading,
    isFetching: isJobsFetching,
    isError: isJobsError,
    refetch: refetchJobs,
  } = usePublicJobs({
    company: slug,
    limit: OPEN_JOBS_LIMIT,
    page,
    sort,
    keyword: keyword || undefined,
  });

  const company = companyData?.data;
  const jobs = jobsData?.data ?? [];
  const totalPages = Math.max(1, jobsData?.meta.totalPages ?? 1);
  const matchedJobs = jobsData?.meta.totalItems ?? 0;
  const currentPage = Math.min(page, totalPages);
  const totalJobs = company?.activeJobCount ?? 0;
  const hasJobFilter = keyword !== "" || sort !== "newest";

  // Halaman aktif bisa melewati total halaman setelah filter berubah.
  useEffect(() => {
    if (!jobsData || isJobsFetching || page <= totalPages) return;
    setPage(totalPages);
  }, [jobsData, isJobsFetching, page, totalPages]);

  useDocumentTitle(company ? `${company.name} | HireHub` : "Company | HireHub");

  const handlePageChange = (nextPage: number) => {
    const bounded = Math.min(Math.max(nextPage, 1), totalPages);
    setPage(bounded);
    document
      .getElementById("company-jobs")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetJobFilters = () => {
    setKeywordInput("");
    setSort("newest");
    setPage(1);
  };

  if (isCompanyLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-48 animate-pulse rounded-3xl border border-line bg-sheet" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="h-40 animate-pulse rounded-2xl border border-line bg-sheet" />
          <div className="h-40 animate-pulse rounded-2xl border border-line bg-sheet" />
        </div>
      </div>
    );
  }

  if (isCompanyError || !company) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6">
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-16 text-center">
          <SearchX className="h-10 w-10 text-ink-3" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-ink">
            Perusahaan tidak ditemukan
          </h1>
          <p className="mt-2 max-w-sm text-sm text-ink-3">
            Profil yang kamu cari mungkin sudah dipindahkan atau dihapus.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void refetchCompany()}
              className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Coba lagi
            </button>
            <Link
              to="/companies"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Semua perusahaan
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const rating = company.rating;
  const hasRating = rating.average !== null && rating.reviewCount > 0;
  const descriptionHtml = DOMPurify.sanitize(
    company.description ?? "<p>Profil perusahaan ini belum diisi.</p>",
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        to="/companies"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-3 transition hover:text-accent-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Direktori perusahaan
      </Link>

      <header className="mt-6 overflow-hidden rounded-3xl border border-line bg-sheet shadow-sm">
        <div className="bg-linear-to-br from-accent-soft via-paper to-paper px-6 py-8 sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            {company.logo ? (
              <img
                src={company.logo}
                alt={`Logo ${company.name}`}
                className="h-20 w-20 shrink-0 rounded-2xl border border-line bg-white object-cover"
              />
            ) : (
              <span
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-ink text-xl font-extrabold text-accent"
                aria-hidden="true"
              >
                {companyInitials(company.name)}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {company.name}
              </h1>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-2">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  {company.industry ?? "Industri belum diisi"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {company.city ?? "Lokasi belum diisi"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
                  {totalJobs} lowongan aktif
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sheet px-3 py-1.5 text-sm font-semibold text-ink shadow-sm">
                  <Star
                    className="h-4 w-4 text-accent"
                    aria-hidden="true"
                  />
                  {hasRating
                    ? `${rating.average?.toFixed(1)} dari 5`
                    : "Belum ada rating"}
                  <span className="font-normal text-ink-3">
                    ({rating.reviewCount} review)
                  </span>
                </span>
                <Link
                  to={`/companies/${company.slug}/reviews`}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-sheet px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
                >
                  <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
                  Lihat review
                </Link>
                <Link
                  to={`/jobs?company=${encodeURIComponent(company.slug)}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent hover:text-ink"
                >
                  <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
                  Lihat semua di halaman lowongan
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Informasi perusahaan"
        className="mt-8 flex gap-1 border-b border-line"
      >
        <button
          type="button"
          role="tab"
          id="tab-jobs"
          aria-selected={activeTab === "jobs"}
          aria-controls="panel-jobs"
          onClick={() => setActiveTab("jobs")}
          className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            activeTab === "jobs"
              ? "border-ink text-ink"
              : "border-transparent text-ink-3 hover:text-ink"
          }`}
        >
          <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
          Lowongan aktif
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-bold text-ink">
            {totalJobs}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          id="tab-about"
          aria-selected={activeTab === "about"}
          aria-controls="panel-about"
          onClick={() => setActiveTab("about")}
          className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            activeTab === "about"
              ? "border-ink text-ink"
              : "border-transparent text-ink-3 hover:text-ink"
          }`}
        >
          <Building2 className="h-4 w-4" aria-hidden="true" />
          Profil perusahaan
        </button>
      </div>

      {activeTab === "jobs" ? (
        <section
          id="panel-jobs"
          role="tabpanel"
          aria-labelledby="tab-jobs"
          className="mt-6"
        >
          <div id="company-jobs" className="scroll-mt-24">
            <div className="flex flex-col gap-4 rounded-2xl border border-line bg-sheet p-4 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-5">
              <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-line bg-paper px-3 py-2.5 transition focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30">
                <Search
                  className="h-4 w-4 shrink-0 text-ink-3"
                  aria-hidden="true"
                />
                <span className="sr-only">
                  Cari lowongan di {company.name}
                </span>
                <input
                  type="search"
                  value={keywordInput}
                  onChange={(event) => {
                    setKeywordInput(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari posisi di perusahaan ini"
                  className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
                />
              </label>

              <label className="block text-xs font-semibold tracking-wide text-ink-2 uppercase sm:w-48">
                Urutkan
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value as JobSort);
                    setPage(1);
                  }}
                  className="mt-1.5 w-full cursor-pointer rounded-xl border border-line bg-paper px-3 py-2 text-sm font-normal normal-case tracking-normal text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30"
                >
                  <option value="newest">Terbaru</option>
                  <option value="oldest">Terlama</option>
                </select>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-3" aria-live="polite">
                {isJobsLoading
                  ? "Memuat lowongan..."
                  : keyword
                    ? `${matchedJobs} lowongan cocok dengan "${keyword}" di ${company.name}.`
                    : `${matchedJobs} lowongan aktif dari ${company.name}.`}
              </p>
              {hasJobFilter && (
                <button
                  type="button"
                  onClick={resetJobFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-accent-ink underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset filter
                </button>
              )}
            </div>

            {isJobsLoading ? (
              <div className="mt-4 space-y-4" aria-hidden="true">
                {Array.from({ length: 2 }, (_, index) => (
                  <div
                    key={index}
                    className="h-36 animate-pulse rounded-2xl border border-line bg-sheet"
                  />
                ))}
              </div>
            ) : isJobsError ? (
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-10 text-center">
                <SearchX className="h-9 w-9 text-ink-3" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-ink">
                  Gagal memuat lowongan perusahaan ini.
                </p>
                <button
                  type="button"
                  onClick={() => void refetchJobs()}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent hover:text-ink"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Coba lagi
                </button>
              </div>
            ) : jobs.length > 0 ? (
              <div
                className={`mt-4 space-y-4 transition-opacity ${
                  isJobsFetching ? "opacity-60" : "opacity-100"
                }`}
              >
                {jobs.map((job) => (
                  <JobListingCard
                    key={job.id}
                    job={toJobCardModel(job)}
                    categoryName={categoryLabel(job.category)}
                    distanceKm={job.distanceKm}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-10 text-center">
                <SearchX className="h-9 w-9 text-ink-3" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-ink">
                  {keyword
                    ? `Tidak ada lowongan yang cocok dengan "${keyword}".`
                    : "Belum ada lowongan aktif dari perusahaan ini."}
                </p>
                {hasJobFilter && (
                  <button
                    type="button"
                    onClick={resetJobFilters}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Reset filter
                  </button>
                )}
              </div>
            )}

            {!isJobsLoading && !isJobsError && totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        </section>
      ) : (
        <section
          id="panel-about"
          role="tabpanel"
          aria-labelledby="tab-about"
          className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
        >
          <div className="rounded-2xl border border-line bg-sheet p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-bold text-ink">Tentang perusahaan</h2>
            <div
              className="prose prose-sm mt-4 max-w-none leading-relaxed text-ink-2 [&_a]:text-accent-ink [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: descriptionHtml }}
            />
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-line bg-sheet p-6 shadow-sm">
              <h2 className="text-lg font-bold text-ink">Rating kandidat</h2>
              <p className="mt-2 text-sm text-ink-3">
                {hasRating
                  ? `Rata-rata ${rating.average?.toFixed(1)} dari ${rating.reviewCount} review.`
                  : "Belum ada kandidat yang menulis review."}
              </p>
              <dl className="mt-5 space-y-4">
                {RATING_CRITERIA.map((criteria) => (
                  <div key={criteria.key}>
                    <div className="flex items-center justify-between text-xs font-semibold text-ink-2">
                      <dt>{criteria.label}</dt>
                      <dd>
                        {rating[criteria.key] === null
                          ? "—"
                          : rating[criteria.key]!.toFixed(1)}
                      </dd>
                    </div>
                    <div className="mt-1.5">
                      <RatingBar value={rating[criteria.key]} />
                    </div>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-line bg-sheet p-6 shadow-sm">
              <h2 className="text-lg font-bold text-ink">Kontak</h2>
              <ul className="mt-4 space-y-3 text-sm text-ink-2">
                <li className="flex items-start gap-2.5">
                  <Globe
                    className="mt-0.5 h-4 w-4 shrink-0 text-ink-3"
                    aria-hidden="true"
                  />
                  {company.website ? (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="break-all text-accent-ink hover:underline"
                    >
                      {company.website}
                    </a>
                  ) : (
                    <span>Website belum diisi</span>
                  )}
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-ink-3"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${company.email}`}
                    className="break-all hover:underline"
                  >
                    {company.email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-ink-3"
                    aria-hidden="true"
                  />
                  <span>{company.phone}</span>
                </li>
              </ul>
            </div>
          </aside>
        </section>
      )}
    </div>
  );
}
