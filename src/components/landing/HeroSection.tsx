import type { ReactNode } from "react";
import { Clock } from "lucide-react";
import { jobCategories } from "../../data/landingMockData";
import type { JobSearchQuery } from "../../types/landing";
import JobSearchBar from "./JobSearchBar";

interface HeroSectionProps {
  query: JobSearchQuery;
  onQueryChange: (query: JobSearchQuery) => void;
  onSearch: (query: JobSearchQuery) => void;
  onUseMyLocation?: () => void;
  isLocating?: boolean;
  /** Jumlah lowongan aktif dari API; undefined selama masih dimuat. */
  activeJobCount?: number;
  /** Daftar 5 lowongan terbaru yang ditampilkan di dalam hero. */
  children?: ReactNode;
}

export default function HeroSection({
  query,
  onQueryChange,
  onSearch,
  onUseMyLocation,
  isLocating,
  activeJobCount,
  children,
}: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative scroll-mt-28 overflow-hidden bg-linear-to-b from-accent-soft/70 via-paper to-paper px-4 pt-16 pb-20 sm:pt-20 sm:pb-24"
    >
      <div
        className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-accent/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-40 -left-32 h-80 w-80 rounded-full bg-ink/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Find the job, read the details, then apply.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-3 sm:text-lg">
            HireHub brings openings from companies across Indonesia onto one
            page. Filter by role, city, and field. Everything is visible before
            you even have an account.
          </p>

          <div className="mt-9">
            <JobSearchBar
              query={query}
              categories={jobCategories}
              onQueryChange={onQueryChange}
              onSearch={onSearch}
              onUseMyLocation={onUseMyLocation}
              isLocating={isLocating}
            />
          </div>

          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-ink-3">
            <Clock className="h-4 w-4" aria-hidden="true" />
            {activeJobCount === undefined
              ? "Memuat lowongan terbaru..."
              : `${activeJobCount.toLocaleString("id-ID")} lowongan aktif siap dilihat.`}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}
