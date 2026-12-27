import { useEffect, useMemo, useRef, useState } from "react";
import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import {
  Building2,
  LoaderCircle,
  RotateCcw,
  SearchX,
} from "lucide-react";
import { useDebounceValue } from "usehooks-ts";
import CompanyCard from "../components/companies/CompanyCard";
import CompanyFilters from "../components/companies/CompanyFilters";
import Pagination from "../components/jobs/Pagination";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePublicCompanies } from "../hooks/usePublicCompanies";
import {
  COMPANY_SORT_OPTIONS,
  type PublicCompanyQuery,
  type PublicCompanySort,
} from "../types/publicCompany";

const COMPANIES_PER_PAGE = 12;
const SEARCH_DEBOUNCE_MS = 400;

const VALID_SORTS: readonly PublicCompanySort[] = COMPANY_SORT_OPTIONS.map(
  (option) => option.value,
);

const companyListingParsers = {
  search: parseAsString.withDefault(""),
  city: parseAsString.withDefault(""),
  sort: parseAsStringLiteral(VALID_SORTS).withDefault("name"),
  page: parseAsInteger.withDefault(1),
};

type CompanyListingUrlState = {
  search: string;
  city: string;
  sort: PublicCompanySort;
  page: number;
};

type CompanyListingUrlPatch = {
  [Key in keyof CompanyListingUrlState]?: CompanyListingUrlState[Key] | null;
};

function CompanyCardSkeleton() {
  return (
    <div
      className="h-64 animate-pulse rounded-2xl border border-line bg-sheet"
      aria-hidden="true"
    />
  );
}

export default function CompanyListingPage() {
  useDocumentTitle("Companies | HireHub");

  const [query, setQuery] = useQueryStates(companyListingParsers, {
    history: "replace",
  });
  const search = query.search;
  const city = query.city;
  const sort = query.sort;
  const page =
    Number.isFinite(query.page) && query.page >= 1
      ? Math.floor(query.page)
      : 1;

  // Input pencarian diketik lokal lalu di-debounce agar request tidak
  // dikirim pada setiap ketukan tombol.
  const [searchInput, setSearchInput] = useState(search);
  const [cityInput, setCityInput] = useState(city);
  const [debouncedSearch] = useDebounceValue(searchInput, SEARCH_DEBOUNCE_MS);
  const [debouncedCity] = useDebounceValue(cityInput, SEARCH_DEBOUNCE_MS);

  // Nilai URL yang berubah dari luar (tombol back, reset) disalin ke input.
  useEffect(() => setSearchInput(search), [search]);
  useEffect(() => setCityInput(city), [city]);

  useEffect(() => {
    if (query.page < 1) void setQuery({ page: null });
  }, [query.page, setQuery]);

  // SearchParams terbaru disimpan di ref supaya efek debounce hanya berjalan
  // saat nilainya berubah, bukan pada setiap perubahan query string.
  const searchRef = useRef(search);
  const cityRef = useRef(city);
  searchRef.current = search;
  cityRef.current = city;

  useEffect(() => {
    const value = debouncedSearch.trim();
    if (value === searchRef.current.trim()) return;

    void setQuery({ search: value === "" ? null : value, page: null });
  }, [debouncedSearch, setQuery]);

  useEffect(() => {
    const value = debouncedCity.trim();
    if (value === cityRef.current.trim()) return;

    void setQuery({ city: value === "" ? null : value, page: null });
  }, [debouncedCity, setQuery]);

  const dataQuery = useMemo<PublicCompanyQuery>(
    () => ({
      page,
      limit: COMPANIES_PER_PAGE,
      search: search || undefined,
      city: city || undefined,
      sort,
    }),
    [page, search, city, sort],
  );

  const { data, isLoading, isFetching, isError, refetch } =
    usePublicCompanies(dataQuery);

  const companies = data?.data ?? [];
  const totalPages = Math.max(1, data?.meta.totalPages ?? 1);
  const totalItems = data?.meta.totalItems ?? 0;
  const currentPage = Math.min(page, totalPages);

  // Urutan bukan filter, jadi tidak ikut dihitung pada badge "aktif".
  const activeFilterCount = [search, city].filter(
    (value) => value.trim() !== "",
  ).length;

  const updateQuery = (patch: CompanyListingUrlPatch) => {
    void setQuery(patch);
  };

  const handleClear = () => {
    setSearchInput("");
    setCityInput("");
    updateQuery({
      search: null,
      city: null,
      sort: null,
      page: null,
    });
  };

  const handleSortChange = (value: PublicCompanySort) => {
    updateQuery({
      sort: value === "name" ? null : value,
      page: null,
    });
  };

  const handlePageChange = (nextPage: number) => {
    const bounded = Math.min(Math.max(nextPage, 1), totalPages);
    updateQuery({ page: bounded <= 1 ? null : bounded });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Halaman dari URL bisa melebihi total halaman (mis. filter berubah).
  // Setelah data tersedia, koreksi ke halaman terakhir yang valid.
  useEffect(() => {
    if (!data || isFetching || page <= totalPages) return;

    void setQuery({ page: totalPages <= 1 ? null : totalPages });
  }, [data, isFetching, page, totalPages, setQuery]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-bold tracking-[0.2em] text-accent-ink uppercase">
          Company directory
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Kenali perusahaan sebelum melamar.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-2">
          Telusuri profil perusahaan yang sedang membuka lowongan, lengkap dengan
          industri, lokasi, dan rating dari kandidat lain.
        </p>
        {!isLoading && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-sm font-semibold text-ink">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            {totalItems} perusahaan ditemukan
          </p>
        )}
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <CompanyFilters
            search={searchInput}
            city={cityInput}
            sort={sort}
            activeFilterCount={activeFilterCount}
            onSearchChange={setSearchInput}
            onCityChange={setCityInput}
            onSortChange={handleSortChange}
            onClear={handleClear}
          />
        </div>

        <section aria-label="Daftar perusahaan" className="min-w-0">
          {isError ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-16 text-center">
              <SearchX className="h-10 w-10 text-ink-3" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold text-ink">
                Gagal memuat perusahaan
              </h2>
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
            <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <CompanyCardSkeleton key={index} />
              ))}
            </div>
          ) : companies.length > 0 ? (
            <div
              className={`grid gap-4 transition-opacity sm:grid-cols-2 ${
                isFetching ? "opacity-60" : "opacity-100"
              }`}
            >
              {companies.map((company) => (
                <CompanyCard key={company.id} company={company} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-sheet px-6 py-16 text-center">
              <SearchX className="h-10 w-10 text-ink-3" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold text-ink">
                Tidak ada perusahaan yang cocok
              </h2>
              <p className="mt-2 max-w-sm text-sm text-ink-3">
                Coba kata kunci lain, ganti kota, atau reset filter.
              </p>
              <button
                type="button"
                onClick={handleClear}
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset filter
              </button>
            </div>
          )}

          {isFetching && !isLoading && (
            <p className="mt-4 flex items-center gap-2 text-sm text-ink-3">
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              Memperbarui daftar...
            </p>
          )}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </section>
      </div>
    </div>
  );
}
