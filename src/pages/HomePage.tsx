import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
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
import { jobCategories, latestJobs } from "../data/landingMockData";
import { useLocationStore } from "../stores/locationStore";
import type { JobSearchQuery } from "../types/landing";

const MAX_LATEST_JOBS = 5;

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState<JobSearchQuery>({
    keyword: "",
    location: "",
    categoryId: "",
  });

  const visibleJobs = useMemo(() => {
    const keyword = query.keyword.toLowerCase();
    const location = query.location.toLowerCase();

    return latestJobs
      .filter((job) => !query.categoryId || job.categoryId === query.categoryId)
      .filter(
        (job) =>
          !keyword ||
          job.title.toLowerCase().includes(keyword) ||
          job.company.toLowerCase().includes(keyword),
      )
      .filter(
        (job) =>
          !location ||
          job.location.toLowerCase().includes(location) ||
          job.city?.toLowerCase().includes(location) ||
          job.province?.toLowerCase().includes(location),
      )
      .slice(0, MAX_LATEST_JOBS);
  }, [query]);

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

    if (nextQuery.keyword.trim()) params.set("keyword", nextQuery.keyword.trim());
    if (nextQuery.location.trim()) params.set("city", nextQuery.location.trim());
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
        />
        <TrustStrip />
        <StatsBand />
        <JobCategories
          categories={jobCategories}
          activeCategoryId={query.categoryId || null}
          onSelectCategory={handleSelectCategory}
        />
        <JobsNearYou />
        <LatestJobs
          jobs={visibleJobs}
          activeFilters={activeFilters}
          onClearFilters={handleClearFilters}
        />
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
