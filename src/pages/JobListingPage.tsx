import { useEffect, useMemo, useRef, useState } from "react";
import {
  parseAsFloat,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import {
  LoaderCircle,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import { useDebounceValue } from "usehooks-ts";
import CompanyCombobox from "../components/jobs/CompanyCombobox";
import FilterPanel from "../components/jobs/FilterPanel";
import JobListingCard from "../components/jobs/JobListingCard";
import Pagination from "../components/jobs/Pagination";
import LocationPicker from "../components/location/LocationPicker";
import { jobCategories } from "../data/landingMockData";
import { cityDisplayName, findCityByCode } from "../lib/geo";
import { toJobCardModel } from "../lib/jobViewModel";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePublicJobs } from "../hooks/usePublicJobs";
import type { PublicJobQuery } from "../types/publicJob";
import type { EmploymentType, WorkMode } from "../types/landing";
import {
  DEFAULT_JOB_LISTING_FILTERS,
  EMPLOYMENT_TYPES,
  POSTED_WITHIN_OPTIONS,
  WORK_MODES,
  formatPostedRangeLabel,
  type JobListingFilters,
  type JobSortOption,
  type PostedWithin,
} from "../lib/jobListing";

import {
  useLocationBootstrap,
  useLocationStore,
} from "../stores/locationStore";

const JOBS_PER_PAGE = 8;
const KEYWORD_DEBOUNCE_MS = 400;

const VALID_CATEGORIES: readonly string[] = [
  "",
  ...jobCategories.map((category) => category.id),
];
const VALID_EMPLOYMENT_TYPES: readonly (EmploymentType | "")[] = [
  "",
  ...EMPLOYMENT_TYPES,
];
const VALID_WORK_MODES: readonly (WorkMode | "")[] = ["", ...WORK_MODES];
const VALID_POSTED_WITHIN: readonly PostedWithin[] = POSTED_WITHIN_OPTIONS.map(
  (option) => option.value,
);
const VALID_SORTS: readonly JobSortOption[] = ["newest", "oldest", "distance"];

const jobListingParsers = {
  keyword: parseAsString.withDefault(""),
  category: parseAsStringLiteral(VALID_CATEGORIES).withDefault(""),
  company: parseAsString.withDefault(""),
  employmentType: parseAsStringLiteral(VALID_EMPLOYMENT_TYPES).withDefault(""),
  workMode: parseAsStringLiteral(VALID_WORK_MODES).withDefault(""),
  postedWithin: parseAsStringLiteral(VALID_POSTED_WITHIN).withDefault(""),
  postedFrom: parseAsString.withDefault(""),
  postedTo: parseAsString.withDefault(""),
  radius: parseAsFloat.withDefault(DEFAULT_JOB_LISTING_FILTERS.radiusKm),
  city: parseAsString.withDefault(""),
  sort: parseAsStringLiteral(VALID_SORTS).withDefault("newest"),
  page: parseAsInteger.withDefault(1),
};

type JobListingUrlState = {
  keyword: string;
  category: string;
  company: string;
  employmentType: EmploymentType | "";
  workMode: WorkMode | "";
  postedWithin: PostedWithin;
  postedFrom: string;
  postedTo: string;
  radius: number;
  city: string;
  sort: JobSortOption;
  page: number;
};

type JobListingUrlPatch = {
  [Key in keyof JobListingUrlState]?: JobListingUrlState[Key] | null;
};

const MAX_RADIUS_KM = 500;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const sanitizeRadius = (value: number) =>
  Number.isFinite(value) && value >= 0 && value <= MAX_RADIUS_KM
    ? value
    : DEFAULT_JOB_LISTING_FILTERS.radiusKm;

const sanitizePage = (value: number) =>
  Number.isFinite(value) && value >= 1 ? Math.floor(value) : 1;

const sanitizeDate = (value: string) => (DATE_PATTERN.test(value) ? value : "");

const emptyToNull = (value: string) => {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

function companyLabelFromSlug(slug: string): string {
  const words = slug
    .split("-")
    .filter((word) => word && !["pt", "cv", "ud", "tbk"].includes(word));

  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function JobCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-line bg-sheet p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="h-12 w-12 shrink-0 rounded-xl bg-paper" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-2/3 rounded bg-paper" />
          <div className="h-3 w-1/3 rounded bg-paper" />
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded-lg bg-paper" />
            <div className="h-6 w-16 rounded-lg bg-paper" />
            <div className="h-6 w-24 rounded-lg bg-paper" />
          </div>
        </div>
        <div className="hidden w-48 shrink-0 space-y-2 sm:block">
          <div className="h-3 w-20 rounded bg-paper" />
          <div className="h-4 w-28 rounded bg-paper" />
        </div>
      </div>
    </div>
  );
}

export default function JobListingPage() {
  useLocationBootstrap();
  useDocumentTitle("Find Jobs | HireHub");

  const [query, setQuery] = useQueryStates(jobListingParsers, {
    history: "replace",
  });

  // URL adalah sumber kebenaran: filter, sort, dan halaman dipetakan dari
  // state nuqs, sehingga tombol back, deep link, dan perubahan filter tetap
  // konsisten tanpa menyalin state terpisah.
  const filters = useMemo<JobListingFilters>(
    () => ({
      ...DEFAULT_JOB_LISTING_FILTERS,
      keyword: query.keyword,
      categoryId: query.category,
      company: query.company,
      employmentType: query.employmentType,
      workMode: query.workMode,
      postedWithin: query.postedWithin,
      postedFrom:
        query.postedWithin === "custom" ? sanitizeDate(query.postedFrom) : "",
      postedTo:
        query.postedWithin === "custom" ? sanitizeDate(query.postedTo) : "",
      radiusKm: sanitizeRadius(query.radius),
    }),
    [
      query.keyword,
      query.category,
      query.company,
      query.employmentType,
      query.workMode,
      query.postedWithin,
      query.postedFrom,
      query.postedTo,
      query.radius,
    ],
  );
  const sort = query.sort;
  const page = sanitizePage(query.page);

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [keywordInput, setKeywordInput] = useState(query.keyword);
  const [debouncedKeyword] = useDebounceValue(
    keywordInput,
    KEYWORD_DEBOUNCE_MS,
  );

  const cityName = useLocationStore((state) => state.cityName);
  const cityCode = useLocationStore((state) => state.cityCode);
  const coords = useLocationStore((state) => state.coords);
  const source = useLocationStore((state) => state.source);
  const clearLocation = useLocationStore((state) => state.clearLocation);
  const requestGps = useLocationStore((state) => state.requestGps);
  const setManualCityByName = useLocationStore(
    (state) => state.setManualCityByName,
  );

  const cityRecord = findCityByCode(cityCode);
  const displayCity = cityRecord ? cityDisplayName(cityRecord) : cityName;

  const locationMode: "nearby" | "city" | null =
    source === "gps" ? "nearby" : source === "manual" ? "city" : null;

  // Normalisasi nilai URL yang tidak valid agar tidak dikirim ke API.
  useEffect(() => {
    const patch: JobListingUrlPatch = {};

    if (query.page < 1) patch.page = null;
    if (
      !Number.isFinite(query.radius) ||
      query.radius < 0 ||
      query.radius > MAX_RADIUS_KM
    ) {
      patch.radius = null;
    }
    if (query.postedWithin !== "custom") {
      if (query.postedFrom !== "") patch.postedFrom = null;
      if (query.postedTo !== "") patch.postedTo = null;
    } else {
      if (query.postedFrom !== "" && !DATE_PATTERN.test(query.postedFrom)) {
        patch.postedFrom = null;
      }
      if (query.postedTo !== "" && !DATE_PATTERN.test(query.postedTo)) {
        patch.postedTo = null;
      }
    }

    if (Object.keys(patch).length > 0) void setQuery(patch);
  }, [
    query.page,
    query.radius,
    query.postedWithin,
    query.postedFrom,
    query.postedTo,
    setQuery,
  ]);

  // Terapkan kota dari URL (?city=Bandung) ke store lokasi.
  const lastCityApplied = useRef<string | null>(null);
  useEffect(() => {
    if (query.city === lastCityApplied.current) return;
    lastCityApplied.current = query.city;

    if (query.city) setManualCityByName(query.city);
  }, [query.city, setManualCityByName]);

  // Keyword pada input mengikuti URL (mis. deep link atau tombol back).
  useEffect(() => {
    setKeywordInput(query.keyword);
  }, [query.keyword]);

  // Keyword ditulis ke URL setelah debounce agar tidak membanjiri riwayat.
  const keywordRef = useRef(query.keyword);
  keywordRef.current = query.keyword;
  useEffect(() => {
    const nextKeyword = debouncedKeyword.trim();
    if (nextKeyword === keywordRef.current.trim()) return;

    void setQuery({
      keyword: nextKeyword === "" ? null : nextKeyword,
      page: null,
    });
  }, [debouncedKeyword, setQuery]);

  // GPS baru aktif setelah halaman terbuka: urutkan berdasarkan jarak.
  const previousSource = useRef(source);
  useEffect(() => {
    if (source === "gps" && previousSource.current !== "gps") {
      void setQuery({ sort: "distance", page: null });
    }
    previousSource.current = source;
  }, [source, setQuery]);

  // Sort "distance" tidak berarti tanpa koordinat.
  const effectiveSort: JobSortOption =
    !coords && sort === "distance" ? "newest" : sort;

  const queryParams = useMemo<Partial<PublicJobQuery>>(() => {
    const nextQuery: Partial<PublicJobQuery> = {
      page,
      limit: JOBS_PER_PAGE,
      keyword: filters.keyword,
      category: filters.categoryId,
      company: filters.company || undefined,
      employmentType: filters.employmentType,
      workMode: filters.workMode,
      sort: effectiveSort,
    };

    if (filters.postedWithin === "custom") {
      nextQuery.postedFrom = filters.postedFrom;
      nextQuery.postedTo = filters.postedTo;
    } else {
      nextQuery.postedWithin = filters.postedWithin;
    }

    if (locationMode === "nearby" && coords) {
      nextQuery.latitude = coords.latitude;
      nextQuery.longitude = coords.longitude;
      nextQuery.radiusKm = filters.radiusKm;
    } else if (cityName) {
      nextQuery.city = cityName;
    }

    return nextQuery;
  }, [filters, effectiveSort, page, locationMode, coords, cityName]);

  const { data, isLoading, isFetching, isError, refetch } =
    usePublicJobs(queryParams);

  const jobs = data?.data ?? [];
  const meta = data?.meta;
  const totalPages = Math.max(1, meta?.totalPages ?? 1);
  const totalItems = meta?.totalItems ?? 0;
  const currentPage = Math.min(page, totalPages);

  // Halaman dari URL bisa melebihi total halaman (mis. filter berubah).
  // Setelah meta tersedia, koreksi ke halaman terakhir yang valid.
  useEffect(() => {
    if (!meta || isFetching || page <= totalPages) return;
    void setQuery({ page: totalPages <= 1 ? null : totalPages });
  }, [meta, isFetching, page, totalPages, setQuery]);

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
    if (filters.company) {
      labels.push(`Perusahaan: ${companyLabelFromSlug(filters.company)}`);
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
    const next: JobListingUrlPatch = { page: null };

    if (patch.keyword !== undefined) next.keyword = emptyToNull(patch.keyword);
    if (patch.categoryId !== undefined) {
      next.category = emptyToNull(patch.categoryId);
    }
    if (patch.company !== undefined) next.company = emptyToNull(patch.company);
    if (patch.employmentType !== undefined) {
      next.employmentType = patch.employmentType || null;
    }
    if (patch.workMode !== undefined) {
      next.workMode = patch.workMode || null;
    }
    if (patch.postedWithin !== undefined) {
      next.postedWithin = patch.postedWithin || null;
    }
    if (patch.postedFrom !== undefined) {
      next.postedFrom = emptyToNull(patch.postedFrom);
    }
    if (patch.postedTo !== undefined) {
      next.postedTo = emptyToNull(patch.postedTo);
    }
    if (patch.radiusKm !== undefined) {
      next.radius =
        patch.radiusKm === DEFAULT_JOB_LISTING_FILTERS.radiusKm
          ? null
          : patch.radiusKm;
    }

    void setQuery(next);
  };

  // Reset mengembalikan kondisi default: jika izin lokasi perangkat masih
  // diberikan, daftar kembali mengikuti lokasi user; jika tidak, kembali ke
  // lowongan terbaru.
  const clearAllFilters = () => {
    setKeywordInput("");

    if (source === "gps") {
      void setQuery({
        keyword: null,
        category: null,
        company: null,
        employmentType: null,
        workMode: null,
        postedWithin: null,
        postedFrom: null,
        postedTo: null,
        radius: null,
        city: null,
        sort: "distance",
        page: null,
      });
      return;
    }

    void setQuery({
      keyword: null,
      category: null,
      company: null,
      employmentType: null,
      workMode: null,
      postedWithin: null,
      postedFrom: null,
      postedTo: null,
      radius: null,
      city: null,
      sort: null,
      page: null,
    });
    clearLocation();

    if (typeof navigator === "undefined" || !navigator.permissions?.query) {
      return;
    }

    void navigator.permissions
      .query({ name: "geolocation" })
      .then((permission) => {
        if (permission.state === "granted") void requestGps();
      })
      .catch(() => {});
  };

  const changeSort = (value: JobSortOption) => {
    void setQuery({
      sort: value === "newest" ? null : value,
      page: null,
    });
  };

  const changePage = (nextPage: number) => {
    const bounded = Math.min(Math.max(nextPage, 1), totalPages);
    void setQuery({
      page: bounded <= 1 ? null : bounded,
    });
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
    companyControl: (
      <CompanyCombobox
        value={filters.company || null}
        onSelect={(slug) => updateFilters({ company: slug ?? "" })}
      />
    ),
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
                value={keywordInput}
                onChange={(event) => setKeywordInput(event.target.value)}
                placeholder="Search title, company, or city"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
              />
              {isFetching && (
                <LoaderCircle
                  className="h-4 w-4 shrink-0 animate-spin text-ink-3"
                  aria-hidden="true"
                />
              )}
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
                  : filters.company
                    ? `Lowongan di ${companyLabelFromSlug(filters.company)}`
                    : "All jobs"}
              </h2>
              <div
                className="mt-3 flex flex-wrap items-center gap-3"
                aria-live="polite"
              >
                <span className="rounded-xl text-sm font-medium text-gray-500">
                  {isLoading ? "Memuat lowongan..." : `${totalItems} results`}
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

              {isError ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-14 text-center">
                  <SearchX
                    className="h-10 w-10 text-ink-3"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 text-lg font-semibold text-ink">
                    Gagal memuat lowongan
                  </h3>
                  <p className="mt-2 max-w-sm text-sm text-ink-3">
                    Periksa koneksi internetmu lalu coba lagi.
                  </p>
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Coba lagi
                  </button>
                </div>
              ) : isLoading ? (
                <div className="space-y-4" aria-hidden="true">
                  {Array.from({ length: JOBS_PER_PAGE }, (_, index) => (
                    <JobCardSkeleton key={index} />
                  ))}
                </div>
              ) : jobs.length > 0 ? (
                <div
                  className={`space-y-4 transition-opacity ${
                    isFetching ? "opacity-60" : "opacity-100"
                  }`}
                >
                  {jobs.map((job) => (
                    <JobListingCard
                      key={job.id}
                      job={toJobCardModel(job)}
                      categoryName={
                        jobCategories.find(
                          (category) => category.id === job.category,
                        )?.name ?? job.category
                      }
                      distanceKm={job.distanceKm}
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
                    Try another keyword or location, widen the radius, or remove
                    some filters to see more openings.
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

              {!isLoading && !isError && totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={changePage}
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
