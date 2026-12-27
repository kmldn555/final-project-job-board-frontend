import { useState } from "react";
import { Link, useParams } from "react-router";
import type { AxiosError } from "axios";
import {
  AlertCircle,
  ArrowLeft,
  BriefcaseBusiness,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Crown,
  ExternalLink,
  FileText,
  MapPin,
  RotateCcw,
  SearchX,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import EmailVerificationRequired from "@/components/auth/EmailVerificationRequired";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  useMyApplicationDetail,
  useWithdrawApplication,
} from "@/hooks/useApplications";
import { useAuthStore } from "@/stores/authStore";
import {
  formatApplicationDate,
  formatApplicationDateTime,
  formatRupiah,
} from "@/lib/application";
import {
  companyInitials,
  formatLocationLabel,
  formatSalaryRange,
  logoClassFor,
} from "@/lib/jobViewModel";
import {
  MY_APPLICATION_STATUS_BADGE,
  MY_APPLICATION_STATUS_LABELS,
} from "@/types/application";

function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-hidden="true">
      <div className="h-4 w-36 rounded bg-paper" />
      <div className="rounded-2xl border border-line bg-sheet p-6 shadow-card">
        <div className="flex items-start gap-4">
          <div className="h-14 w-14 rounded-xl bg-paper" />
          <div className="flex-1 space-y-3">
            <div className="h-7 w-2/3 rounded bg-paper" />
            <div className="h-4 w-1/3 rounded bg-paper" />
            <div className="h-6 w-32 rounded-full bg-paper" />
          </div>
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="h-72 rounded-2xl border border-line bg-sheet p-6" />
        <div className="h-72 rounded-2xl border border-line bg-sheet p-6" />
      </div>
    </div>
  );
}

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const isEmailVerified = useAuthStore(
    (state) => state.user?.isEmailVerified ?? false,
  );
  const detailQuery = useMyApplicationDetail(id);
  const withdrawMutation = useWithdrawApplication(id);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const application = detailQuery.data?.data;
  const error = detailQuery.error as AxiosError<{ message?: string }> | null;
  const isNotFound = error?.response?.status === 404;

  useDocumentTitle(
    application
      ? `${application.job.title} | Lamaran Saya | HireHub`
      : "Detail Lamaran | HireHub",
  );

  if (!isEmailVerified) {
    return (
      <div className="mx-auto w-full max-w-xl">
        <EmailVerificationRequired
          title="Verifikasi email untuk melihat detail lamaran"
          description="Demi keamanan akun, detail lamaran hanya dapat dibuka setelah email kamu terverifikasi. Buka halaman profil untuk mengirim ulang link verifikasi."
        />
      </div>
    );
  }

  if (detailQuery.isLoading) {
    return <DetailSkeleton />;
  }

  if (detailQuery.isError || !application) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-14 text-center">
        <SearchX className="h-10 w-10 text-ink-3" aria-hidden="true" />
        <h1 className="mt-4 text-xl font-bold text-ink">
          {isNotFound ? "Lamaran tidak ditemukan" : "Gagal memuat lamaran"}
        </h1>
        <p className="mt-2 text-sm text-ink-3">
          {isNotFound
            ? "Lamaran ini tidak ada atau bukan milik akunmu."
            : error?.response?.data?.message ||
              "Terjadi kesalahan saat memuat detail lamaran. Silakan coba lagi."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {!isNotFound && (
            <button
              type="button"
              onClick={() => void detailQuery.refetch()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Coba Lagi
            </button>
          )}
          <Link
            to="/applications"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-sheet px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-paper"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Lamaran Saya
          </Link>
        </div>
      </div>
    );
  }

  const { job } = application;
  const location = formatLocationLabel(job.city, job.province);
  const logoText = companyInitials(job.company.name);
  const logoClass = logoClassFor(job.company.name);
  const history =
    application.statusHistory.length > 0
      ? application.statusHistory
      : [
          {
            id: "initial",
            status: application.status,
            note: "Lamaran dibuat.",
            createdAt: application.createdAt,
          },
        ];
  const isLatestStatus = (index: number) => index === history.length - 1;

  const handleWithdraw = async () => {
    try {
      await withdrawMutation.mutateAsync(application.id);
      setConfirmOpen(false);
      toast.success("Lamaran berhasil ditarik.");
    } catch (withdrawError) {
      const withdrawAxiosError = withdrawError as AxiosError<{
        message?: string;
      }>;
      toast.error(
        withdrawAxiosError.response?.data?.message ||
          "Gagal menarik lamaran. Silakan coba lagi.",
      );
    }
  };

  return (
    <div>
      <Link
        to="/applications"
        className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-ink-2 transition hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Lamaran Saya
      </Link>

      <header className="mt-4 rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-base font-bold ${logoClass}`}
            aria-hidden="true"
          >
            {logoText}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                {job.title}
              </h1>
              {application.isPriority && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  Prioritas
                </span>
              )}
            </div>

            <p className="mt-1 text-sm text-ink-3">
              {job.company.name}
              {job.company.industry ? ` · ${job.company.industry}` : ""}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${MY_APPLICATION_STATUS_BADGE[application.status]}`}
              >
                {MY_APPLICATION_STATUS_LABELS[application.status]}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-3">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Dilamar {formatApplicationDate(application.createdAt)}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-3">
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
                {formatSalaryRange(job.salaryMin, job.salaryMax)}
              </span>
            </div>
          </div>

          <Link
            to={`/jobs/${job.id}`}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-line bg-sheet px-4 py-2 text-xs font-semibold text-ink-2 transition hover:border-accent hover:bg-accent-soft hover:text-ink"
          >
            Lihat Lowongan
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {application.status === "PENDING_TEST" && (
        <section className="mt-5 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-amber-900">
                Selesaikan pre-selection test
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                Lamaranmu sudah tersimpan, tetapi belum diteruskan ke
                perusahaan. Kerjakan 25 soal pre-selection test terlebih dahulu.
                {job.passingScore !== null &&
                  ` Nilai minimal (passing score): ${job.passingScore}.`}
              </p>
            </div>
          </div>

          <Link
            to={`/jobs/${job.id}/pre-test`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:bg-ink-2"
          >
            Kerjakan Pre-Test
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      )}

      {application.status === "REJECTED" && (
        <section className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-bold text-rose-800">
              Lamaran ini tidak dilanjutkan oleh perusahaan
            </h2>
            <p className="mt-1 text-sm text-rose-700">
              {application.rejectionReason ||
                "Perusahaan tidak mencantumkan alasan penolakan."}
            </p>
          </div>
        </section>
      )}

      {application.status === "WITHDRAWN" && (
        <section className="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-paper p-5">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-ink-3"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-bold text-ink">
              Lamaran ini sudah ditarik
            </h2>
            <p className="mt-1 text-sm text-ink-2">
              Kamu menarik lamaran ini sehingga perusahaan tidak lagi
              memprosesnya. Kamu tidak dapat mengirim ulang lamaran ke lowongan
              yang sama.
            </p>
          </div>
        </section>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
            <h2 className="text-lg font-bold tracking-tight text-ink">
              Riwayat Status Lamaran
            </h2>
            <p className="mt-1 text-xs text-ink-3">
              Catatan perjalanan lamaranmu dari pengiriman hingga status
              terbaru.
            </p>

            <ol className="relative mt-5 space-y-5 border-l border-line pl-6">
              {history.map((item, index) => (
                <li key={item.id} className="relative">
                  <span
                    className={`absolute -left-8 top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                      isLatestStatus(index)
                        ? "border-ink bg-accent"
                        : "border-line bg-sheet"
                    }`}
                    aria-hidden="true"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${MY_APPLICATION_STATUS_BADGE[item.status]}`}
                    >
                      {MY_APPLICATION_STATUS_LABELS[item.status]}
                    </span>
                    {isLatestStatus(index) && (
                      <span className="text-[11px] font-bold uppercase tracking-wide text-accent-ink">
                        Status saat ini
                      </span>
                    )}
                  </div>
                  {item.note && (
                    <p className="mt-1.5 text-sm text-ink-2">{item.note}</p>
                  )}
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-3">
                    <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {formatApplicationDateTime(item.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {(application.interviews.length > 0 ||
            application.status === "INTERVIEW") && (
            <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-ink">
                <CalendarDays
                  className="h-5 w-5 text-accent-ink"
                  aria-hidden="true"
                />
                Jadwal Wawancara
              </h2>

              {application.interviews.length === 0 ? (
                <p className="mt-3 rounded-xl border border-dashed border-line bg-paper p-4 text-sm text-ink-3">
                  Perusahaan sedang menjadwalkan wawancara. Jadwal akan tampil
                  di halaman ini setelah ditetapkan.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {application.interviews.map((interview) => {
                    const isLink = /^https?:\/\//i.test(
                      interview.locationOrLink,
                    );

                    return (
                      <article
                        key={interview.id}
                        className="rounded-xl border border-violet-200 bg-violet-50/60 p-4"
                      >
                        <p className="flex items-center gap-2 text-sm font-bold text-ink">
                          <CalendarClock
                            className="h-4 w-4 shrink-0 text-violet-700"
                            aria-hidden="true"
                          />
                          {formatApplicationDateTime(interview.scheduledAt)}
                        </p>

                        <div className="mt-3 space-y-2 text-sm text-ink-2">
                          <p className="flex items-start gap-2">
                            {isLink ? (
                              <ExternalLink
                                className="mt-0.5 h-4 w-4 shrink-0 text-ink-3"
                                aria-hidden="true"
                              />
                            ) : (
                              <MapPin
                                className="mt-0.5 h-4 w-4 shrink-0 text-ink-3"
                                aria-hidden="true"
                              />
                            )}
                            {isLink ? (
                              <a
                                href={interview.locationOrLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="break-all font-semibold text-accent-ink underline underline-offset-2 hover:text-ink"
                              >
                                {interview.locationOrLink}
                              </a>
                            ) : (
                              <span>{interview.locationOrLink}</span>
                            )}
                          </p>

                          {interview.notes && (
                            <p className="rounded-lg bg-sheet/80 p-3 text-xs leading-relaxed text-ink-2">
                              <span className="font-semibold text-ink">
                                Catatan:{" "}
                              </span>
                              {interview.notes}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
            <h2 className="text-lg font-bold tracking-tight text-ink">
              Lowongan yang Dilamar
            </h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink-3">Posisi</dt>
                <dd className="mt-0.5 font-semibold text-ink">{job.title}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">Perusahaan</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {job.company.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">Lokasi</dt>
                <dd className="mt-0.5 font-medium text-ink">{location}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">Tipe &amp; mode kerja</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {job.employmentType} · {job.workMode}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">Batas lamaran</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {formatApplicationDate(job.deadline)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">Status lowongan</dt>
                <dd
                  className={`mt-0.5 font-semibold ${
                    job.isOpen ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {job.isOpen ? "Masih dibuka" : "Sudah ditutup"}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card">
            <h2 className="text-sm font-bold text-ink">Ringkasan Lamaran</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-3">Expected salary</dt>
                <dd className="text-right font-semibold text-ink">
                  {formatRupiah(application.expectedSalary)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-3">Tanggal melamar</dt>
                <dd className="text-right font-medium text-ink">
                  {formatApplicationDate(application.createdAt)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-3">Skor pre-test</dt>
                <dd className="text-right font-medium text-ink">
                  {application.testScore !== null ? (
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-emerald-600"
                        aria-hidden="true"
                      />
                      {application.testScore} / 100
                    </span>
                  ) : (
                    <span className="text-ink-3">Belum ada</span>
                  )}
                </dd>
              </div>
              {job.passingScore !== null && (
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-3">Passing score</dt>
                  <dd className="text-right font-medium text-ink">
                    {job.passingScore} / 100
                  </dd>
                </div>
              )}
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-3">Prioritas</dt>
                <dd className="text-right font-medium text-ink">
                  {application.isPriority ? "Ya" : "Tidak"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card">
            <h2 className="text-sm font-bold text-ink">CV Lamaran</h2>
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-paper p-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {application.cvFileName || "CV Lamaran"}
                </p>
                <p className="text-xs text-ink-3">Format PDF, DOC, atau DOCX</p>
              </div>
            </div>
            <a
              href={application.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Lihat / Unduh CV
            </a>
            <p className="mt-2 text-xs leading-relaxed text-ink-3">
              Tautan CV bersifat rahasia dan hanya berlaku sementara. Muat ulang
              halaman ini bila tautan sudah kedaluwarsa.
            </p>
          </section>

          {application.canWithdraw && (
            <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card">
              <h2 className="text-sm font-bold text-ink">Tarik Lamaran</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
                Jika kamu menarik lamaran, perusahaan tidak akan memprosesnya
                lagi dan kamu tidak dapat melamar ulang ke lowongan yang sama.
              </p>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                disabled={withdrawMutation.isPending}
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60 cursor-pointer"
              >
                Tarik Lamaran
              </button>
            </section>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Tarik lamaran ini?"
        description={`Lamaran untuk ${job.title} di ${job.company.name} akan ditarik dan tidak dapat dikirim ulang ke lowongan ini.`}
        confirmLabel="Ya, Tarik Lamaran"
        cancelLabel="Batal"
        tone="danger"
        isPending={withdrawMutation.isPending}
        onConfirm={() => void handleWithdraw()}
        onCancel={() => {
          if (!withdrawMutation.isPending) setConfirmOpen(false);
        }}
      />
    </div>
  );
}
