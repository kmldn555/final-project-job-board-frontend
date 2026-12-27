import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useDebounceValue } from "usehooks-ts";
import AudienceBanners from "../components/landing/AudienceBanners";
import FAQ from "../components/landing/FAQ";
import HeroSection from "../components/landing/HeroSection";
import HowItWorks from "../components/landing/HowItWorks";
import JobCategories from "../components/landing/JobCategories";
import JobsNearYou from "../components/landing/JobsNearYou";
import LatestJobs from "../components/landing/LatestJobs";
import SalaryInsights from "../components/landing/SalaryInsights";
import StatsBand from "../components/landing/StatsBand";
import Testimonials from "../components/landing/Testimonials";
import TrustStrip from "../components/landing/TrustStrip";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { jobCategories } from "../data/landingMockData";
import { toJobCardModel } from "../lib/jobViewModel";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePublicJobs, usePublicJobStats } from "../hooks/usePublicJobs";
import { useLocationStore } from "../stores/locationStore";
import type { JobSearchQuery } from "../types/landing";

const MAX_LATEST_JOBS = 5;
const KEYWORD_DEBOUNCE_MS = 400;

export default function Home() {
  useDocumentTitle("HireHub — Find your next job");

  const navigate = useNavigate();
  const [query, setQuery] = useState<JobSearchQuery>({
    keyword: "",
    location: "",
    categoryId: "",
  });

  // Ketikan pada kolom pencarian hero di-debounce agar tidak memicu
  // request baru pada setiap huruf.
  const [debouncedKeyword] = useDebounceValue(
    query.keyword.trim(),
    KEYWORD_DEBOUNCE_MS,
  );

  // Lowongan terbaru diambil dari API; filter hero ikut dikirim ke server.
  const { data, isLoading, isError, refetch } = usePublicJobs({
    page: 1,
    limit: MAX_LATEST_JOBS,
    keyword: debouncedKeyword || undefined,
    category: query.categoryId || undefined,
    city: query.location.trim() || undefined,
  });

  // Angka pada hero, stats band, dan kategori berasal dari data nyata.
  const { data: statsData } = usePublicJobStats();
  const stats = statsData?.data;

  const openPositionsByCategory = useMemo(() => {
    const entries = (stats?.categories ?? []).map(
      (category) => [category.id, category.count] as const,
    );

    return Object.fromEntries(entries) as Record<string, number>;
  }, [stats]);

  const visibleJobs = useMemo(
    () => (data?.data ?? []).map((job) => toJobCardModel(job)),
    [data],
  );

  const activeFilters = useMemo(() => {
    const filters: string[] = [];

    if (query.keyword) filters.push(`Role: ${query.keyword}`);
    if (query.location) filters.push(`Location: ${query.location}`);

    const category = jobCategories.find((item) => item.id === query.categoryId);
    if (category) filters.push(category.name);

    return filters;
  }, [query]);

  const jobsPath = (nextQuery: JobSearchQuery) => {
    const params = new URLSearchParams();

    if (nextQuery.keyword.trim())
      params.set("keyword", nextQuery.keyword.trim());
    if (nextQuery.location.trim())
      params.set("city", nextQuery.location.trim());
    if (nextQuery.categoryId) params.set("category", nextQuery.categoryId);

    const search = params.toString();
    return search ? `/jobs?${search}` : "/jobs";
  };

  // Sinkronkan hasil "Gunakan lokasi saya" di hero dengan kolom kota.
  const gpsCity = useLocationStore((state) =>
    state.source === "gps" ? state.cityName : null,
  );
  const isLocating = useLocationStore((state) => state.status === "requesting");
  const requestGps = useLocationStore((state) => state.requestGps);

  useEffect(() => {
    if (gpsCity) setQuery((current) => ({ ...current, location: gpsCity }));
  }, [gpsCity]);

  const handleSearch = (nextQuery: JobSearchQuery) => {
    setQuery(nextQuery);
    navigate(jobsPath(nextQuery));
  };

  const handleSelectCategory = (categoryId: string | null) => {
    const nextQuery = { ...query, categoryId: categoryId ?? "" };
    setQuery(nextQuery);
    navigate(jobsPath(nextQuery));
  };

  const handleClearFilters = () => {
    setQuery({ keyword: "", location: "", categoryId: "" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="flex-1">
        <HeroSection
          query={query}
          onQueryChange={setQuery}
          onSearch={handleSearch}
          onUseMyLocation={() => void requestGps()}
          isLocating={isLocating}
          activeJobCount={stats?.totalJobs}
        >
          <LatestJobs
            embedded
            jobs={visibleJobs}
            activeFilters={activeFilters}
            onClearFilters={handleClearFilters}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => void refetch()}
          />
        </HeroSection>
        <TrustStrip />
        <StatsBand stats={stats} />
        <JobCategories
          categories={jobCategories}
          activeCategoryId={query.categoryId || null}
          onSelectCategory={handleSelectCategory}
          openPositions={openPositionsByCategory}
        />
        <JobsNearYou />
        <HowItWorks />
        <SalaryInsights />
        <Testimonials />
        <FAQ />
        <AudienceBanners />
      </main>

      <Footer />
    </div>
  );
}
