import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import DOMPurify from "dompurify";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/authStore";
import {
  ArrowLeft,
  Building2,
  Clock,
  MapPin,
  SearchX,
  Share2,
  Wallet,
} from "lucide-react";
import JobListingCard from "../components/jobs/JobListingCard";
import SaveJobButton from "../components/jobs/SaveJobButton";
import { jobCategories } from "../data/landingMockData";
import { usePublicJobDetail } from "../hooks/usePublicJobs";
import {
  formatLocationLabel,
  formatRelativePostedAt,
  formatSalaryRange,
  logoClassFor,
  companyInitials,
  toJobCardModel,
} from "../lib/jobViewModel";
import type { PublicJobDetail } from "../types/publicJob";

const applyButtonClass =
  "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60";
const shareButtonClass =
  "inline-flex min-h-11 w-11 items-center justify-center rounded-xl border border-line bg-sheet text-ink-2 transition hover:border-accent hover:bg-accent-soft sm:w-auto sm:px-5";

const RICH_TEXT_CONFIG = {
  ALLOWED_TAGS: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "ul",
    "ol",
    "li",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "blockquote",
    "a",
    "code",
    "pre",
    "hr",
    "span",
  ],
  ALLOWED_ATTR: ["href", "target", "rel", "class"],
};

function sanitizeRichText(html: string): string {
  return DOMPurify.sanitize(html, RICH_TEXT_CONFIG);
}

function categoryLabel(categoryId: string): string {
  return (
    jobCategories.find((category) => category.id === categoryId)?.name ??
    categoryId
  );
}

function shareJob(job: PublicJobDetail) {
  const url = window.location.href;

  navigator
    .share?.({
      title: job.title,
      text: `Check out this job at ${job.company.name}`,
      url,
    })
    .catch(() => {
      navigator.clipboard.writeText(url);
      alert("Link copied to clipboard!");
    });
}

function DetailSkeleton() {
  return (
    <div className="px-4 py-10 sm:py-14" aria-hidden="true">
      <div className="mx-auto max-w-7xl animate-pulse space-y-6">
        <div className="h-4 w-28 rounded bg-paper" />
        <div className="rounded-2xl border border-line bg-sheet p-5 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="h-14 w-14 shrink-0 rounded-xl bg-paper" />
            <div className="flex-1 space-y-4">
              <div className="h-7 w-2/3 rounded bg-paper" />
              <div className="h-4 w-1/3 rounded bg-paper" />
              <div className="flex gap-2">
                <div className="h-6 w-20 rounded-lg bg-paper" />
                <div className="h-6 w-24 rounded-lg bg-paper" />
              </div>
              <div className="h-4 w-1/2 rounded bg-paper" />
            </div>
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <div className="h-64 rounded-2xl border border-line bg-sheet p-6" />
          </div>
          <div className="h-56 rounded-2xl border border-line bg-sheet p-6" />
        </div>
      </div>
    </div>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.user?.role);

  const { data, isLoading, isError } = usePublicJobDetail(id);
  const job = data?.data;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = job
      ? `${job.title} at ${job.company.name} | HireHub`
      : "Job | HireHub";
  }, [job]);

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (isError || !job) {
    return (
      <div className="px-4 py-16 sm:py-24">
        <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-14 text-center">
          <SearchX className="h-10 w-10 text-ink-3" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-ink">Job not found</h1>
          <p className="mt-2 text-sm text-ink-3">
            This opening may have been closed or removed.
          </p>
          <Link
            to="/jobs"
            className="mt-6 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Back to all jobs
          </Link>
        </div>
      </div>
    );
  }

  const salary = formatSalaryRange(job.salaryMin, job.salaryMax);
  const location = formatLocationLabel(job.city, job.province);
  const postedAt = formatRelativePostedAt(job.createdAt);
  const categoryName = categoryLabel(job.category);
  const logoText = companyInitials(job.company.name);
  const logoClass = logoClassFor(job.company.name);
  const descriptionHtml = sanitizeRichText(job.description);
  const companyDescriptionHtml = job.company.description
    ? sanitizeRichText(job.company.description)
    : null;

  const handleApply = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/jobs/${job.id}` } });
      return;
    }

    if (role !== "USER") {
      toast.error("Hanya akun pelamar (USER) yang dapat melamar lowongan.");
      return;
    }

    if (!job.isOpen) {
      toast.error("Lowongan ini sudah ditutup dan tidak menerima lamaran baru.");
      return;
    }

    // Form lamaran dimiliki fitur Apply Job terpisah. Tombol tetap memberi
    // umpan balik yang jelas sampai alur tersebut dihubungkan.
    toast.info(
      "Form lamaran belum tersedia di build ini. Simpan lowongan ini agar tidak terlewat.",
    );
  };

  return (
    <div className="px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-ink-2 transition hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to jobs
        </Link>

        <section className="mt-6 rounded-2xl border border-line bg-sheet p-5 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-base font-bold ${logoClass}`}
              aria-hidden="true"
            >
              {logoText}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {job.title}
                </h1>
                {job.isFeatured && (
                  <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-ink">
                    Featured
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm text-ink-3">
                {job.company.name}
                {categoryName ? ` · ${categoryName}` : ""}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-semibold text-ink">
                  {job.workMode}
                </span>
                <span className="rounded-lg bg-paper px-2.5 py-1 text-xs font-medium text-ink-2">
                  {job.employmentType}
                </span>
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    job.isOpen
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {job.isOpen
                    ? "Sedang menerima lamaran"
                    : "Lowongan sudah ditutup"}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-3">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {salary}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Posted {postedAt}
                </span>
              </div>

              <div className="mt-6 flex items-center gap-3 lg:hidden">
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={!job.isOpen}
                  title={
                    job.isOpen
                      ? "Lamar lowongan ini"
                      : "Lowongan sudah ditutup"
                  }
                  className={applyButtonClass}
                >
                  Apply Now
                </button>
                <button
                  type="button"
                  title="Share this job"
                  onClick={() => shareJob(job)}
                  className={shareButtonClass}
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only sm:ml-2">Share</span>
                </button>
                <SaveJobButton jobId={job.id} />
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="space-y-6">
            <section className="rounded-2xl border border-line bg-sheet p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold tracking-tight text-ink">
                Job description
              </h2>
              <div
                className="prose prose-sm mt-3 max-w-none text-sm leading-relaxed text-ink-2 [&_a]:text-accent-ink [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-base [&_h2]:font-bold [&_h3]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
                // Deskripsi sudah di-sanitize backend (whitelist tag) dan
                // disaring ulang dengan DOMPurify sebelum dirender.
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
              />

              {job.tags.length > 0 && (
                <div className="mt-6 border-t border-line pt-4">
                  <h3 className="text-xs font-semibold tracking-wide text-ink-3 uppercase">
                    Tags &amp; kualifikasi
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {job.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-paper px-2.5 py-1 text-xs font-medium text-ink-2"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-sheet p-5 shadow-sm">
              <div className="hidden gap-3 lg:flex">
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={!job.isOpen}
                  title={
                    job.isOpen
                      ? "Lamar lowongan ini"
                      : "Lowongan sudah ditutup"
                  }
                  className={applyButtonClass}
                >
                  Apply Now
                </button>
                <button
                  type="button"
                  title="Share this job"
                  onClick={() => shareJob(job)}
                  className={shareButtonClass}
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">Share</span>
                </button>
                <SaveJobButton jobId={job.id} />
              </div>

              <h2 className="mt-5 text-sm font-bold text-ink">Job overview</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-3">Salary range</dt>
                  <dd className="text-right font-semibold text-ink">
                    {salary}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-3">Employment type</dt>
                  <dd className="text-right font-medium text-ink">
                    {job.employmentType}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-3">Work mode</dt>
                  <dd className="text-right font-medium text-ink">
                    {job.workMode}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-3">Category</dt>
                  <dd className="text-right font-medium text-ink">
                    {categoryName}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-3">Posted</dt>
                  <dd className="text-right font-medium text-ink">
                    {postedAt}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-3">Deadline</dt>
                  <dd className="text-right font-medium text-ink">
                    {new Date(job.deadline).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-3">Status lowongan</dt>
                  <dd
                    className={`text-right font-semibold ${
                      job.isOpen ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {job.isOpen ? "Aktif" : "Ditutup"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-line bg-sheet p-5 shadow-sm">
              <h2 className="text-sm font-bold text-ink">
                About {job.company.name}
              </h2>
              {companyDescriptionHtml && (
                <div
                  className="prose prose-sm mt-3 max-w-none text-sm leading-relaxed text-ink-2 [&_a]:text-accent-ink [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
                  // Deskripsi perusahaan berupa rich text dari RTE admin.
                  dangerouslySetInnerHTML={{ __html: companyDescriptionHtml }}
                />
              )}
              <ul className="mt-4 space-y-2 text-sm text-ink-2">
                {job.company.industry && (
                  <li className="flex items-center gap-2">
                    <Building2
                      className="h-4 w-4 shrink-0 text-ink-3"
                      aria-hidden="true"
                    />
                    {job.company.industry}
                  </li>
                )}
                {job.company.city && (
                  <li className="flex items-center gap-2">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-ink-3"
                      aria-hidden="true"
                    />
                    {job.company.city}
                  </li>
                )}
              </ul>
            </div>
          </aside>
        </div>

        {job.relatedJobs.length > 0 && (
          <section className="mt-16">
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Similar openings
            </h2>
            <div className="mt-6 grid gap-4">
              {job.relatedJobs.map((relatedJob) => (
                <JobListingCard
                  key={relatedJob.id}
                  job={toJobCardModel(relatedJob)}
                  categoryName={categoryLabel(relatedJob.category)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
