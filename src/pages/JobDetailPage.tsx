import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  Building2,
  Check,
  Clock,
  MapPin,
  SearchX,
  Share2,
  Users,
  Wallet,
} from "lucide-react";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import JobListingCard from "../components/jobs/JobListingCard";
import { jobCategories, latestJobs } from "../data/landingMockData";

interface JobSectionProps {
  title: string;
  items: string[];
}

function JobSection({ title, items }: JobSectionProps) {
  if (items.length === 0) return null;

  return (
    <section className="rounded-2xl border border-line bg-sheet p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold tracking-tight text-ink">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li
            key={item}
            className="flex gap-3 text-sm leading-relaxed text-ink-2"
          >
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink"
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();

  const job = useMemo(
    () => latestJobs.find((item) => item.id === id),
    [id],
  );
  const category = useMemo(
    () =>
      job
        ? jobCategories.find((item) => item.id === job.categoryId)
        : undefined,
    [job],
  );

  const similarJobs = useMemo(() => {
    if (!job) return [];
    return latestJobs
      .filter((item) => item.categoryId === job.categoryId && item.id !== job.id)
      .slice(0, 3);
  }, [job]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (job) {
      document.title = `${job.title} at ${job.company} | HireHub`;
    } else {
      document.title = "Job Not Found | HireHub";
    }
  }, [id, job]);

  if (!job) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <Navbar />
        <main className="flex-1 px-4 py-16 sm:py-24">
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
        </main>
        <Footer />
      </div>
    );
  }

  const applyButtonClass =
    "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60";
  const shareButtonClass =
    "inline-flex min-h-11 w-11 items-center justify-center rounded-xl border border-line bg-sheet text-ink-2 transition hover:border-accent hover:bg-accent-soft sm:w-auto sm:px-5";

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="flex-1 px-4 py-10 sm:py-14">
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
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-base font-bold ${job.logoClass}`}
                aria-hidden="true"
              >
                {job.logoText}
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
                  {job.company}
                  {category ? ` · ${category.name}` : ""}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-semibold text-ink">
                    {job.workMode}
                  </span>
                  <span className="rounded-lg bg-paper px-2.5 py-1 text-xs font-medium text-ink-2">
                    {job.employmentType}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-3">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {job.salary}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Posted {job.postedAt}
                  </span>
                </div>

                <div className="mt-6 flex items-center gap-3 lg:hidden">
                  <button
                    type="button"
                    disabled
                    title="Applications will be available soon"
                    className={applyButtonClass}
                  >
                    Apply Now
                  </button>
                  <button
                    type="button"
                    title="Share this job"
                    onClick={() => {
                      navigator.share?.({
                        title: job.title,
                        text: `Check out this job at ${job.company}`,
                        url: window.location.href,
                      }).catch(() => {
                        navigator.clipboard.writeText(window.location.href);
                        alert("Link copied to clipboard!");
                      });
                    }}
                    className={shareButtonClass}
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only sm:ml-2">Share</span>
                  </button>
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
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink-2">
                  {job.description}
                </p>
              </section>

              <JobSection
                title="Responsibilities"
                items={job.responsibilities}
              />
              <JobSection
                title="Qualifications"
                items={job.qualifications}
              />
              <JobSection title="Requirements" items={job.requirements} />
            </div>

            <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl border border-line bg-sheet p-5 shadow-sm">
                <div className="hidden gap-3 lg:flex">
                  <button
                    type="button"
                    disabled
                    title="Applications will be available soon"
                    className={applyButtonClass}
                  >
                    Apply Now
                  </button>
                  <button
                    type="button"
                    title="Share this job"
                    onClick={() => {
                      navigator.share?.({
                        title: job.title,
                        text: `Check out this job at ${job.company}`,
                        url: window.location.href,
                      }).catch(() => {
                        navigator.clipboard.writeText(window.location.href);
                        alert("Link copied to clipboard!");
                      });
                    }}
                    className={shareButtonClass}
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">Share</span>
                  </button>
                </div>
                <p className="mt-2 hidden text-center text-xs text-ink-3 lg:block">
                  Applications open soon.
                </p>

                <h2 className="mt-5 text-sm font-bold text-ink">
                  Job overview
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-ink-3">Salary range</dt>
                    <dd className="text-right font-semibold text-ink">
                      {job.salary}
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
                  {category && (
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-ink-3">Category</dt>
                      <dd className="text-right font-medium text-ink">
                        {category.name}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-ink-3">Posted</dt>
                    <dd className="text-right font-medium text-ink">
                      {job.postedAt}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-line bg-sheet p-5 shadow-sm">
                <h2 className="text-sm font-bold text-ink">
                  About {job.company}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">
                  {job.companyProfile.description}
                </p>
                <ul className="mt-4 space-y-2 text-sm text-ink-2">
                  <li className="flex items-center gap-2">
                    <Building2
                      className="h-4 w-4 shrink-0 text-ink-3"
                      aria-hidden="true"
                    />
                    {job.companyProfile.industry}
                  </li>
                  <li className="flex items-center gap-2">
                    <Users
                      className="h-4 w-4 shrink-0 text-ink-3"
                      aria-hidden="true"
                    />
                    {job.companyProfile.size}
                  </li>
                  <li className="flex items-center gap-2">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-ink-3"
                      aria-hidden="true"
                    />
                    {job.location}
                  </li>
                </ul>
              </div>
            </aside>
          </div>

          {similarJobs.length > 0 && (
            <section className="mt-16">
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Similar openings
              </h2>
              <div className="mt-6 grid gap-4">
                {similarJobs.map((similarJob) => (
                  <JobListingCard
                    key={similarJob.id}
                    job={similarJob}
                    categoryName={category?.name ?? "Other"}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
