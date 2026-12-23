import { Link } from "react-router";
import { Clock, MapPin } from "lucide-react";
import type { Job } from "../../types/landing";
import { formatDistanceKm, type Coordinates } from "../../lib/geo";
import { jobDistanceKm } from "../../lib/jobListing";
import SaveJobButton from "./SaveJobButton";

interface JobListingCardProps {
  job: Job;
  categoryName: string;
  /** Bila diisi, kartu menampilkan perkiraan jarak ke lokasi user. */
  coords?: Coordinates | null;
  /**
   * Jarak yang sudah dihitung backend (endpoint publik). Bila diberikan,
   * nilai ini dipakai dan perhitungan lokal dilewati.
   */
  distanceKm?: number | null;
  /** Sembunyikan tombol simpan (mis. di halaman yang butuh aksi lain). */
  hideSaveButton?: boolean;
}

export default function JobListingCard({
  job,
  categoryName,
  coords = null,
  distanceKm: distanceKmProp,
  hideSaveButton = false,
}: JobListingCardProps) {
  const distanceKm =
    distanceKmProp !== undefined && distanceKmProp !== null
      ? distanceKmProp
      : jobDistanceKm(job, coords);

  return (
    <article className="group rounded-2xl border border-line bg-sheet p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-lg sm:p-6">
      <Link
        to={`/jobs/${job.id}`}
        aria-label={`View details for ${job.title} at ${job.company}`}
        className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${job.logoClass}`}
            aria-hidden="true"
          >
            {job.logoText}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold leading-snug text-ink transition group-hover:text-accent-ink sm:text-lg">
                  {job.title}
                </h3>
                <p className="mt-1 text-sm text-ink-3">{job.company}</p>
              </div>

              {job.isFeatured && (
                <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-ink">
                  Featured
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-semibold text-ink">
                {categoryName}
              </span>
              <span className="rounded-lg bg-paper px-2.5 py-1 text-xs font-medium text-ink-2">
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
                {distanceKm !== null && (
                  <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-ink">
                    {formatDistanceKm(distanceKm)}
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="border-t border-line pt-4 sm:w-48 sm:shrink-0 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
            <p className="text-xs font-semibold tracking-wide text-ink-3 uppercase">
              Salary range
            </p>
            <p className="mt-1 text-sm font-bold text-ink">{job.salary}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-3">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              Posted {job.postedAt}
            </p>
          </div>
        </div>
      </Link>

      {!hideSaveButton && (
        <div className="mt-4 flex items-center justify-end border-t border-line pt-3">
          <SaveJobButton jobId={job.id} withLabel />
        </div>
      )}
    </article>
  );
}
