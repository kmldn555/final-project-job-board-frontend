import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Search, SearchX, SlidersHorizontal } from "lucide-react";
import FilterPanel from "../components/jobs/FilterPanel";
import JobListingCard from "../components/jobs/JobListingCard";
import Pagination from "../components/jobs/Pagination";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { jobCategories, latestJobs } from "../data/landingMockData";
import {
  DEFAULT_JOB_LISTING_FILTERS,
  POSTED_WITHIN_OPTIONS,
  filterAndSortJobs,
  formatPostedRangeLabel,
  type JobListingFilters,
  type JobSortOption,
} from "../lib/jobListing";

const JOBS_PER_PAGE = 8;

const VALID_CATEGORY_IDS = new Set(
  jobCategories.map((category) => category.id),
);
const VALID_LOCATIONS = new Set(latestJobs.map((job) => job.location));

function filtersFromSearch(search: string): JobListingFilters {
  const params = new URLSearchParams(search);
  const categoryId = params.get("category") ?? "";
  const location = params.get("location") ?? "";

  return {
    ...DEFAULT_JOB_LISTING_FILTERS,
    keyword: params.get("keyword") ?? "",
    location: VALID_LOCATIONS.has(location) ? location : "",
    categoryId: VALID_CATEGORY_IDS.has(categoryId) ? categoryId : "",
  };
}

const sortOptions: { value: JobSortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
];

export default function JobListingPage() {
  const [searchParams] = useSearchParams();
  const searchKey = searchParams.toString();
  const [filters, setFilters] = useState<JobListingFilters>(() =>
    filtersFromSearch(searchKey),
  );
  const [sort, setSort] = useState<JobSortOption>("newest");
  const [page, setPage] = useState(1);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const locations = useMemo(
    () =>
      Array.from(new Set(latestJobs.map((job) => job.location))).sort((a, b) =>
        a.localeCompare(b, "en"),
      ),
    [],
  );

  const filteredJobs = useMemo(
    () => filterAndSortJobs(latestJobs, filters, sort, jobCategories),
    [filters, sort],
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredJobs.length / JOBS_PER_PAGE),
  );
  const currentPage = Math.min(page, totalPages);
  const visibleJobs = filteredJobs.slice(
    (currentPage - 1) * JOBS_PER_PAGE,
    currentPage * JOBS_PER_PAGE,
  );

  const activeFilterLabels = useMemo(() => {
    const labels: string[] = [];

    if (filters.keyword.trim()) {
      labels.push(`Keyword: ${filters.keyword.trim()}`);
    }

    const category = jobCategories.find(
      (item) => item.id === filters.categoryId,
    );
    if (category) labels.push(category.name);
    if (filters.location) labels.push(filters.location);
    if (filters.employmentType) labels.push(filters.employmentType);
    if (filters.workMode) labels.push(filters.workMode);

    if (filters.postedWithin === "custom") {
      const range = formatPostedRangeLabel(
        filters.postedFrom,
        filters.postedTo,
      );
      if (range) labels.push(range);
    } else {
      const postedWithin = POSTED_WITHIN_OPTIONS.find(
        (option) => option.value === filters.postedWithin,
      );
      if (postedWithin && postedWithin.value !== "")
        labels.push(postedWithin.label);
    }

    return labels;
  }, [filters]);

  const updateFilters = (patch: Partial<JobListingFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const clearAllFilters = () => {
    setFilters(DEFAULT_JOB_LISTING_FILTERS);
    setSort("newest");
    setPage(1);
  };

  const changeSort = (value: JobSortOption) => {
    setSort(value);
    setPage(1);
  };

  const changePage = (nextPage: number) => {
    setPage(Math.min(Math.max(nextPage, 1), totalPages));
    document
      .getElementById("job-results")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const filterPanelProps = {
    filters,
    categories: jobCategories,
    locations,
    activeFilterCount: activeFilterLabels.length,
    onChange: updateFilters,
    onClear: clearAllFilters,
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-line bg-linear-to-b from-accent-soft/70 via-paper to-paper px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl">
            <p className="text-sm font-semibold tracking-wide text-ink-2 uppercase">
              Find a job
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Find the work that fits you.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-3">
              Browse every open role. Search by position, company, category, or
              location, then narrow it down to what you need.
            </p>

            <div role="search" className="mt-8 max-w-3xl">
              <label className="flex items-center gap-3 rounded-2xl border border-line bg-sheet px-4 py-3 shadow-lg shadow-ink/5 transition focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30">
                <Search
                  className="h-5 w-5 shrink-0 text-ink-3"
                  aria-hidden="true"
                />
                <span className="sr-only">Search jobs</span>
                <input
                  type="search"
                  value={filters.keyword}
                  onChange={(event) =>
                    updateFilters({ keyword: event.target.value })
                  }
                  placeholder="Search title, company, or city"
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
                />
              </label>
            </div>
          </div>
        </section>

        <section id="job-results" className="scroll-mt-24 px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  All jobs
                </h2>
                <div
                  className="mt-3 flex flex-wrap items-center gap-3"
                  aria-live="polite"
                >
                  <span className="rounded-xl text-sm font-medium text-gray-500">
                    {filteredJobs.length} results
                  </span>
                </div>
              </div>

              <label className="block text-xs font-semibold tracking-wide text-ink-2 uppercase">
                Sort by
                <select
                  value={sort}
                  onChange={(event) =>
                    changeSort(event.target.value as JobSortOption)
                  }
                  className="mt-2 w-full cursor-pointer rounded-xl border border-line bg-sheet px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30 sm:w-52"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-6 lg:hidden">
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen((open) => !open)}
                aria-expanded={isMobileFiltersOpen}
                aria-controls="mobile-job-filters"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-sheet px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filter jobs
                {activeFilterLabels.length > 0 && (
                  <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-bold text-ink">
                    {activeFilterLabels.length}
                  </span>
                )}
              </button>
              <div
                id="mobile-job-filters"
                hidden={!isMobileFiltersOpen}
                className="mt-3"
              >
                <FilterPanel {...filterPanelProps} />
              </div>
            </div>

            {activeFilterLabels.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-sheet px-4 py-3 text-sm">
                <span className="text-xs font-semibold tracking-wide text-ink-3 uppercase">
                  Active filters
                </span>
                {activeFilterLabels.map((label) => (
                  <span
                    key={label}
                    className="rounded-full bg-paper px-3 py-1 text-ink"
                  >
                    {label}
                  </span>
                ))}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="ml-auto text-sm font-semibold text-accent-ink underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Clear all filters
                </button>
              </div>
            )}

            <div className="mt-8 grid gap-8 lg:min-h-[calc(100vh-7rem)] lg:grid-cols-[280px_minmax(0,1fr)]">
              <aside className="hidden lg:block">
                <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain pb-1">
                  <FilterPanel {...filterPanelProps} />
                </div>
              </aside>

              <div>
                {visibleJobs.length > 0 ? (
                  <div className="space-y-4">
                    {visibleJobs.map((job) => (
                      <JobListingCard
                        key={job.id}
                        job={job}
                        categoryName={
                          jobCategories.find(
                            (category) => category.id === job.categoryId,
                          )?.name ?? job.categoryId
                        }
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-14 text-center">
                    <SearchX
                      className="h-10 w-10 text-ink-3"
                      aria-hidden="true"
                    />
                    <h3 className="mt-4 text-lg font-semibold text-ink">
                      No matching jobs
                    </h3>
                    <p className="mt-2 max-w-sm text-sm text-ink-3">
                      Try another keyword or location, or remove some filters
                      to see more openings.
                    </p>
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="mt-5 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={changePage}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
