import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  ClipboardCheck,
  Crown,
  FileText,
  LoaderCircle,
  MapPin,
  RotateCcw,
  SearchX,
  Wallet,
} from "lucide-react";
import EmailVerificationRequired from "@/components/auth/EmailVerificationRequired";
import Pagination from "@/components/jobs/Pagination";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useMyApplications } from "@/hooks/useApplications";
import { useAuthStore } from "@/stores/authStore";
import {
  formatApplicationDate,
  formatRupiah,
} from "@/lib/application";
import {
  formatLocationLabel,
  formatSalaryRange,
  logoClassFor,
  companyInitials,
} from "@/lib/jobViewModel";
import {
  MY_APPLICATION_SORT_OPTIONS,
  MY_APPLICATION_STATUS_BADGE,
  MY_APPLICATION_STATUS_FILTERS,
  MY_APPLICATION_STATUS_LABELS,
  type MyApplicationItem,
  type MyApplicationSort,
  type MyApplicationStatus,
} from "@/types/application";

const PAGE_SIZE = 6;

const SELECT_CLASS =
  "min-h-11 rounded-xl border border-line bg-sheet px-3.5 text-sm font-medium text-ink outline-none transition focus:border-ink cursor-pointer";

function ApplicationSkeleton() {
  return (
    <div className="mt-5 space-y-4" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-line bg-sheet p-5 shadow-card"
        >
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-paper" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-2/3 rounded bg-paper" />
              <div className="h-3.5 w-1/2 rounded bg-paper" />
              <div className="h-3.5 w-1/3 rounded bg-paper" />
            </div>
            <div className="h-6 w-24 rounded-full bg-paper" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ApplicationCard({ application }: { application: MyApplicationItem }) {
  const { job } = application;
  const location = formatLocationLabel(job.city, job.province);
  const logoText = companyInitials(job.company.name);
  const logoClass = logoClassFor(job.company.name);

  return (
    <article className="rounded-2xl border border-line bg-sheet p-5 shadow-card transition hover:border-accent/60">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${logoClass}`}
          aria-hidden="true"
        >
          {logoText}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                to={`/applications/${application.id}`}
                className="text-base font-bold tracking-tight text-ink transition hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-lg"
              >
                {job.title}
              </Link>
              <p className="mt-0.5 text-sm text-ink-3">
                {job.company.name}
                {job.company.industry ? ` · ${job.company.industry}` : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {application.isPriority && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  Prioritas
                </span>
              )}
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${MY_APPLICATION_STATUS_BADGE[application.status]}`}
              >
                {MY_APPLICATION_STATUS_LABELS[application.status]}
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-3">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BriefcaseBusiness
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              {job.employmentType} · {job.workMode}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Ekspektasi {formatRupiah(application.expectedSalary)}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-3">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Dilamar {formatApplicationDate(application.createdAt)}
            </span>
            <span>
              Gaji lowongan: {formatSalaryRange(job.salaryMin, job.salaryMax)}
            </span>
            {application.testScore !== null && (
              <span className="font-semibold text-ink-2">
                Skor pre-test: {application.testScore}/100
              </span>
            )}
          </div>

          {application.status === "PENDING_TEST" && (
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-xs text-amber-800">
                <ClipboardCheck
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                Lamaran belum diteruskan ke perusahaan. Selesaikan
                pre-selection test terlebih dahulu.
              </p>
              <Link
                to={`/jobs/${job.id}/pre-test`}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-bold text-white transition hover:bg-ink-2"
              >
                Kerjakan Pre-Test
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}

          {application.status === "REJECTED" && application.rejectionReason && (
            <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
              <span className="font-semibold">Alasan penolakan:</span>{" "}
              {application.rejectionReason}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link
              to={`/applications/${application.id}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink shadow-sm transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Lihat Detail Lamaran
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to={`/jobs/${job.id}`}
              className="inline-flex min-h-10 items-center rounded-xl border border-line bg-sheet px-4 py-2 text-xs font-semibold text-ink-2 transition hover:border-accent hover:bg-accent-soft hover:text-ink"
            >
              Lihat Lowongan
            </Link>
            {!job.isOpen && (
              <span className="text-xs text-ink-3">
                Lowongan sudah ditutup
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ApplicationsPage() {
  useDocumentTitle("Lamaran Saya | HireHub");

  const isEmailVerified = useAuthStore(
    (state) => state.user?.isEmailVerified ?? false,
  );
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"all" | MyApplicationStatus>("all");
  const [sort, setSort] = useState<MyApplicationSort>("newest");

  const { data, isLoading, isError, isFetching, refetch } = useMyApplications({
    page,
    limit: PAGE_SIZE,
    status,
    sort,
  });

  const items = data?.data ?? [];
  const meta = data?.meta;
  const hasActiveFilter = status !== "all" || sort !== "newest";

  useEffect(() => {
    if (meta && meta.totalPages > 0 && page > meta.totalPages) {
      setPage(meta.totalPages);
    }
  }, [meta, page]);

  const handleResetFilter = () => {
    setStatus("all");
    setSort("newest");
    setPage(1);
  };

  return (
    <div>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink-3">
            Aktivitas Kandidat
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Lamaran Saya
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-3">
            Pantau status lamaran, jadwal wawancara, hasil pre-selection test,
            dan alasan penolakan dari lowongan yang kamu lamar.
          </p>
        </div>

        <Link
          to="/jobs"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
          Cari Lowongan
        </Link>
      </header>

      {!isEmailVerified ? (
        <div className="mt-6">
          <EmailVerificationRequired
            title="Verifikasi email untuk melihat lamaran"
            description="Demi keamanan akun, daftar lamaran hanya dapat dibuka setelah email kamu terverifikasi. Buka halaman profil untuk mengirim ulang link verifikasi."
          />
        </div>
      ) : (
        <>
      <section className="mt-6 rounded-2xl border border-line bg-sheet p-4 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="application-status-filter"
                className="text-xs font-semibold text-ink-3"
              >
                Status
              </label>
              <select
                id="application-status-filter"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as "all" | MyApplicationStatus);
                  setPage(1);
                }}
                className={SELECT_CLASS}
              >
                {MY_APPLICATION_STATUS_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="application-sort"
                className="text-xs font-semibold text-ink-3"
              >
                Urutkan
              </label>
              <select
                id="application-sort"
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value as MyApplicationSort);
                  setPage(1);
                }}
                className={SELECT_CLASS}
              >
                {MY_APPLICATION_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilter}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 self-end rounded-xl border border-line bg-paper px-3.5 text-sm font-semibold text-ink-2 transition hover:bg-line/30 hover:text-ink sm:self-end cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>

          {meta && (
            <p className="text-xs text-ink-3 sm:text-right">
              {isFetching && (
                <LoaderCircle
                  className="mr-1 inline h-3.5 w-3.5 animate-spin"
                  aria-hidden="true"
                />
              )}
              Menampilkan{" "}
              <span className="font-semibold text-ink">{items.length}</span> dari{" "}
              <span className="font-semibold text-ink">{meta.totalItems}</span>{" "}
              lamaran
            </p>
          )}
        </div>
      </section>

      {isLoading ? (
        <ApplicationSkeleton />
      ) : isError ? (
        <div className="mt-5 rounded-2xl border border-line bg-sheet p-10 text-center shadow-card">
          <p className="text-sm font-semibold text-rose-600">
            Gagal memuat daftar lamaran.
          </p>
          <p className="mt-1 text-xs text-ink-3">
            Periksa koneksi internetmu lalu coba lagi.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-2 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Coba Lagi
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-14 text-center">
          {hasActiveFilter ? (
            <>
              <SearchX
                className="h-10 w-10 text-ink-3"
                aria-hidden="true"
              />
              <h2 className="mt-4 text-lg font-bold text-ink">
                Tidak ada lamaran yang cocok
              </h2>
              <p className="mt-1 max-w-md text-sm text-ink-3">
                Tidak ditemukan lamaran dengan filter status yang dipilih atau
                urutan saat ini.
              </p>
              <button
                type="button"
                onClick={handleResetFilter}
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-2 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset Filter
              </button>
            </>
          ) : (
            <>
              <FileText className="h-10 w-10 text-ink-3" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-bold text-ink">
                Belum ada lamaran
              </h2>
              <p className="mt-1 max-w-md text-sm text-ink-3">
                Kamu belum mengirim lamaran ke lowongan mana pun. Temukan
                lowongan yang cocok dengan profilmu dan mulai melamar.
              </p>
              <Link
                to="/jobs"
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:brightness-95"
              >
                <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
                Cari Lowongan
              </Link>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="mt-5 space-y-4">
            {items.map((application) => (
              <ApplicationCard key={application.id} application={application} />
            ))}
          </div>

          {meta && (
            <Pagination
              currentPage={meta.page}
              totalPages={meta.totalPages}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}
        </>
      )}
        </>
      )}
    </div>
  );
}
