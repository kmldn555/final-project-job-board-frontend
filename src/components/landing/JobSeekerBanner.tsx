import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

export default function JobSeekerBanner() {
  return (
    <article
      id="jobseekers"
      className="scroll-mt-28 flex h-full flex-col rounded-2xl border border-line bg-accent-soft px-6 py-8 shadow-card sm:px-8"
    >
      <span className="self-start rounded-full bg-ink px-3 py-1 text-xs font-bold text-accent">
        For job seekers
      </span>

      <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Job hunting, minus the hassle.
      </h2>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-2">
        Fill in your profile once, then apply from anywhere. Salary and work
        mode are visible from the start.
      </p>

      <div className="mt-auto pt-8">
        <Link
          to="/register"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Create a job seeker account
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <a
          href="#latest-jobs"
          className="mt-4 block w-fit text-sm font-semibold text-ink-2 underline underline-offset-4 transition hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Browse jobs first
        </a>
      </div>
    </article>
  );
}
