import { useMemo, useState } from "react";
import AudienceBanners from "../components/landing/AudienceBanners";
import FAQ from "../components/landing/FAQ";
import HeroSection from "../components/landing/HeroSection";
import HowItWorks from "../components/landing/HowItWorks";
import JobCategories from "../components/landing/JobCategories";
import LatestJobs from "../components/landing/LatestJobs";
import SalaryInsights from "../components/landing/SalaryInsights";
import StatsBand from "../components/landing/StatsBand";
import Testimonials from "../components/landing/Testimonials";
import TrustStrip from "../components/landing/TrustStrip";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { jobCategories, latestJobs } from "../data/landingMockData";
import type { JobSearchQuery } from "../types/landing";

const MAX_LATEST_JOBS = 5;

export default function Home() {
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
        (job) => !location || job.location.toLowerCase().includes(location),
      )
      .slice(0, MAX_LATEST_JOBS);
  }, [query]);

  const activeFilters = useMemo(() => {
    const filters: string[] = [];

    if (query.keyword) filters.push(`Posisi: ${query.keyword}`);
    if (query.location) filters.push(`Lokasi: ${query.location}`);

    const category = jobCategories.find((item) => item.id === query.categoryId);
    if (category) filters.push(category.name);

    return filters;
  }, [query]);

  const scrollToJobs = () => {
    document
      .getElementById("latest-jobs")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSearch = (nextQuery: JobSearchQuery) => {
    setQuery(nextQuery);
    scrollToJobs();
  };

  const handleSelectCategory = (categoryId: string | null) => {
    setQuery((current) => ({ ...current, categoryId: categoryId ?? "" }));
    scrollToJobs();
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
        />
        <TrustStrip />
        <StatsBand />
        <JobCategories
          categories={jobCategories}
          activeCategoryId={query.categoryId || null}
          onSelectCategory={handleSelectCategory}
        />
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
