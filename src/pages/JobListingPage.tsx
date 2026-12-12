import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { Search, SearchX, SlidersHorizontal } from "lucide-react";
import FilterPanel from "../components/jobs/FilterPanel";
import JobListingCard from "../components/jobs/JobListingCard";
import Pagination from "../components/jobs/Pagination";
import LocationPicker from "../components/location/LocationPicker";
import { jobCategories, latestJobs } from "../data/landingMockData";
import { cityDisplayName, findCityByCode } from "../lib/geo";
import {
  DEFAULT_JOB_LISTING_FILTERS,
  POSTED_WITHIN_OPTIONS,
  filterAndSortJobs,
  formatPostedRangeLabel,
  type JobListingFilters,
  type JobSortOption,
} from "../lib/jobListing";
import {
  useLocationBootstrap,
  useLocationStore,
} from "../stores/locationStore";

const JOBS_PER_PAGE = 8;

const VALID_CATEGORY_IDS = new Set(
  jobCategories.map((category) => category.id),
);

function filtersFromSearch(search: string): JobListingFilters {
  const params = new URLSearchParams(search);
  const categoryId = params.get("category") ?? "";
  const radius = Number(params.get("radius"));
  const radiusKm = Number.isFinite(radius) && radius >= 0
    ? radius
    : DEFAULT_JOB_LISTING_FILTERS.radiusKm;

  return {
    ...DEFAULT_JOB_LISTING_FILTERS,
    keyword: params.get("keyword") ?? "",
    categoryId: VALID_CATEGORY_IDS.has(categoryId) ? categoryId : "",
    radiusKm,
  };
}

function sortFromSearch(search: string): JobSortOption {
  const value = new URLSearchParams(search).get("sort");

  return value === "oldest" || value === "distance" ? value : "newest";
}

export default function JobListingPage() {
  useLocationBootstrap();

  const [searchParams] = useSearchParams();
  const searchKey = searchParams.toString();
  const [filters, setFilters] = useState<JobListingFilters>(() =>
    filtersFromSearch(searchKey),
  );
  const [sort, setSort] = useState<JobSortOption>(() =>
    sortFromSearch(searchKey),
  );
  const [page, setPage] = useState(1);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const cityName = useLocationStore((state) => state.cityName);
  const cityCode = useLocationStore((state) => state.cityCode);
  const coords = useLocationStore((state) => state.coords);
  const source = useLocationStore((state) => state.source);
  const clearLocation = useLocationStore((state) => state.clearLocation);

  const cityRecord = findCityByCode(cityCode);
  const displayCity = cityRecord ? cityDisplayName(cityRecord) : cityName;

  const locationMode: "nearby" | "city" | null =
    source === "gps" ? "nearby" : source === "manual" ? "city" : null;

  const locationFilter = useMemo(
    () =>
      cityName && coords && locationMode
        ? {
            mode: locationMode,
            coords,
            cityName,
            radiusKm: filters.radiusKm,
          }
        : null,
    [cityName, coords, locationMode, filters.radiusKm],
  );

  // Terapkan kota dari URL (?city=Bandung) sekali saat halaman dibuka.
  const hasAppliedCityParam = useRef(false);
  useEffect(() => {
    if (hasAppliedCityParam.current) return;
    hasAppliedCityParam.current = true;

    const city = new URLSearchParams(searchKey).get("city");
    if (city) {
      useLocationStore.getState().setManualCityByName(city);
    }
  }, [searchKey]);

  // GPS baru aktif setelah halaman terbuka: urutkan berdasarkan jarak.
  const previousSource = useRef(source);
  useEffect(() => {
    if (source === "gps" && previousSource.current !== "gps") {
      setSort("distance");
      setPage(1);
    }
    previousSource.current = source;
  }, [source]);

  // Sort "distance" tidak berarti tanpa koordinat.
  const effectiveSort: JobSortOption =
    !coords && sort === "distance" ? "newest" : sort;

  const filteredJobs = useMemo(
    () =>
      filterAndSortJobs(
        latestJobs,
        filters,
        effectiveSort,
        jobCategories,
        locationFilter,
      ),
    [filters, effectiveSort, locationFilter],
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
    if (cityName) {
      const label = displayCity ?? cityName;
      labels.push(locationMode === "nearby" ? `Sekitar ${label}` : label);
    }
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
  }, [filters, cityName, displayCity, locationMode]);

  const updateFilters = (patch: Partial<JobListingFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const clearAllFilters = () => {
    setFilters(DEFAULT_JOB_LISTING_FILTERS);
    setSort("newest");
    setPage(1);
    clearLocation();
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

  const sortOptions = useMemo<{ value: JobSortOption; label: string }[]>(() => {
    const options: { value: JobSortOption; label: string }[] = [
      { value: "newest", label: "Newest" },
      { value: "oldest", label: "Oldest" },
    ];

    if (coords) options.push({ value: "distance", label: "Terdekat" });

    return options;
  }, [coords]);

  const filterPanelProps = {
    filters,
    categories: jobCategories,
    activeFilterCount: activeFilterLabels.length,
    onChange: updateFilters,
    onClear: clearAllFilters,
    locationControl: <LocationPicker variant="compact" />,
    locationMode,
  };

  return (
    <>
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

          <div role="search" className="mt-8 max-w-3xl space-y-3">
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

            <LocationPicker />
          </div>
        </div>
      </section>

      <section id="job-results" className="scroll-mt-24 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {locationMode === "nearby" && displayCity
                  ? `Jobs near ${displayCity}`
                  : "All jobs"}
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
                value={effectiveSort}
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
              {locationMode === "nearby" && displayCity && (
                <p className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-accent/30 bg-accent-soft/60 px-4 py-2.5 text-xs text-ink-2">
                  Menggunakan lokasi perangkat · sekitar {displayCity}
                </p>
              )}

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
                      coords={coords}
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
                    Try another keyword or location, widen the radius, or
                    remove some filters to see more openings.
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
    </>
  );
}
