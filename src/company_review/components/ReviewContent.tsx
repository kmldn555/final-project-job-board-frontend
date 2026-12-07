import {
  BriefcaseBusiness,
  CalendarDays,
  ClipboardCheck,
  Gift,
  Handshake,
  MapPin,
  MessageSquareText,
  Scale,
  Search,
  SlidersHorizontal,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type {
  Company,
  CompanyReview,
  CompanyReviewPagination,
  CompanyReviewSummary,
} from "../types/reviewTypes";

const reviewCategories = [
  {
    icon: Handshake,
    title: "Work Culture",
    rating: "ratingCulture",
  },
  {
    icon: Scale,
    title: "Work-Life Balance",
    rating: "ratingWorkLife",
  },
  {
    icon: Gift,
    title: "Facilities & Benefits",
    rating: "ratingFacilities",
  },
  {
    icon: TrendingUp,
    title: "Career Growth",
    rating: "ratingCareer",
  },
] as const;

interface ReviewContentProps {
  summary: CompanyReviewSummary;
  reviews: CompanyReview[];
  company: Company;
  search: string;
  onSearchChange: (value: string) => void;
  position: string;
  onPositionChange: (value: string) => void;
  positions: string[];
  onReset: () => void;
  rating: "4-5" | "3-4" | "2-3" | "1-2" | "";
  onRatingChange: (value: "4-5" | "3-4" | "2-3" | "1-2" | "") => void;

  // Pagination
  pagination: CompanyReviewPagination;
  onPageChange: (page: number) => void;
}

export default function ReviewContent({
  summary,
  reviews,
  company,
  positions,
  search,
  onSearchChange,
  position,
  onPositionChange,
  onReset,
  rating,
  onRatingChange,
  pagination,
  onPageChange,
}: ReviewContentProps) {
  return (
    <main className="min-h-screen min-w-0 bg-paper px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
      <div className="mx-auto max-w-300">
        {/* Page Heading */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-ink sm:text-2xl">
            Employee Reviews
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Explore real employee experiences and gain insights into the
            company's work environment.
          </p>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
          {/* Rating Distribution */}
          <aside className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
            <div className="mb-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-ink">Rating Distribution</h2>
                <SlidersHorizontal size={18} className="text-ink-3" />
              </div>

              <p className="mt-1 text-xs text-ink-3">
                Based on {summary.totalReviews} reviews
              </p>
            </div>

            <div className="mb-5 flex items-end gap-3 border-b border-line pb-5">
              <span className="text-5xl font-bold tracking-tight text-ink">
                {summary.overallRating.toFixed(1)}
              </span>

              <div className="pb-1">
                <div className="flex gap-0.5 text-accent">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} size={15} fill="currentColor" />
                  ))}
                </div>
                <p className="mt-1 text-xs text-ink-3">Overall Rating</p>
              </div>
            </div>

            {/* Rating Bars */}
            <div className="space-y-4">
              {summary.ratingDistribution.map((item) => (
                <button
                  key={item.range}
                  type="button"
                  onClick={() =>
                    onRatingChange(rating === item.range ? "" : item.range)
                  }
                  className={`group flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                    rating === item.range ? "bg-accent-soft" : "hover:bg-paper"
                  }`}
                >
                  <span
                    className={`flex w-12 shrink-0 items-center gap-1 ${
                      rating === item.range
                        ? "font-bold text-accent-ink"
                        : "text-ink-2"
                    }`}
                  >
                    {item.range}
                    <Star size={13} className="fill-accent text-accent" />
                  </span>

                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-paper">
                    <div
                      className="h-full rounded-full bg-accent transition-all group-hover:opacity-75"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>

                  <span className="w-8 text-right text-xs tabular-nums text-ink-3">
                    {item.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-6 flex items-start gap-2 rounded-lg bg-accent-soft p-3">
              <Star
                size={15}
                className="mt-0.5 shrink-0 fill-accent text-accent"
              />
              <p className="text-xs leading-relaxed text-ink-3">
                Click a star rating row to filter reviews by rating.
              </p>
            </div>
          </aside>

          {/* Review Content */}
          <section className="min-w-0 space-y-5">
            {/* Search & Filter */}
            <div className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-6">
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                    <Search size={19} />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold tracking-wide text-ink">
                      EXPLORE REVIEWS BY POSITION
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-3">
                      Discover employee experiences based on job positions.
                    </p>
                  </div>
                </div>
              </div>

              {/* Search Controls */}
              <div className="flex flex-col gap-3 lg:flex-row">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-sheet px-3.5 py-3 transition-colors focus-within:border-accent">
                  <Search size={18} className="shrink-0 text-ink-3" />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Search reviews by job position..."
                    className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
                  />

                  <button
                    type="button"
                    onClick={onReset}
                    className="shrink-0 text-xs font-medium text-ink-3 transition-colors hover:text-accent-ink"
                  >
                    Reset
                  </button>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-line bg-sheet px-3.5 py-2.5 lg:w-auto">
                  <label
                    htmlFor="position"
                    className="shrink-0 text-xs font-medium text-ink-3"
                  >
                    Position
                  </label>

                  <select
                    id="position"
                    value={position}
                    onChange={(event) => onPositionChange(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none lg:w-40"
                  >
                    <option value="">All Positions</option>

                    {positions.map((jobTitle) => (
                      <option key={jobTitle} value={jobTitle}>
                        {jobTitle}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Review Cards */}
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <article
                  key={review.id}
                  className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-card"
                >
                  {/* Review Header */}
                  <div className="flex flex-col gap-4 border-b border-line p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
                          <BriefcaseBusiness size={21} />
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-ink">
                              {review.jobTitle}
                            </h3>
                          </div>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-3">
                            <span className="flex items-center gap-1.5">
                              <MapPin size={14} />
                              {company.city ?? "Not Provided"}
                            </span>

                            <span className="flex items-center gap-1.5">
                              <CalendarDays size={14} />
                              {new Date(review.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Overall Rating */}
                      <div className="flex items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-2">
                        <Star size={17} className="fill-accent text-accent" />
                        <span className="text-lg font-bold text-accent-ink">
                          {review.overallRating.toFixed(1)}
                        </span>
                        <span className="text-xs text-accent-ink">/ 5</span>
                      </div>
                    </div>
                  </div>

                  {/* Review Body */}
                  <div className="space-y-5 p-5 sm:p-6">
                    {/* Salary Information */}
                    <div className="flex flex-col gap-2 rounded-xl border border-line bg-paper p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                      <div className="flex items-center gap-2">
                        <Wallet
                          size={18}
                          className="shrink-0 text-accent-ink"
                        />
                        <span className="text-xs font-bold text-ink-2">
                          Reported Salary for This Position
                        </span>
                      </div>

                      <p className="font-bold text-ink sm:text-right">
                        {`Rp${review.salaryMin.toLocaleString("id-ID")} - Rp ${review.salaryMax.toLocaleString("id-ID")}`}
                        <span className="ml-1 text-xs font-normal text-ink-3">
                          / month
                        </span>
                      </p>
                    </div>

                    {/* Category Ratings */}
                    <div>
                      <h4 className="mb-3 text-sm font-bold text-ink">
                        Ratings by Category
                      </h4>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                        {reviewCategories.map((category) => {
                          const Icon = category.icon;

                          return (
                            <div
                              key={category.title}
                              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-sheet p-3"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                                  <Icon size={17} />
                                </div>

                                <span className="text-xs font-medium text-ink-2">
                                  {category.title}
                                </span>
                              </div>

                              <div className="flex shrink-0 items-center gap-1">
                                <Star
                                  size={14}
                                  className="fill-accent text-accent"
                                />
                                <span className="text-sm font-bold text-ink">
                                  {review[category.rating].toFixed(1)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Employee Experience */}
                    <div className="rounded-xl border border-line bg-paper p-4 sm:p-5">
                      <div className="mb-3 flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg text-accent-ink">
                          <MessageSquareText size={17} />
                        </div>

                        <h4 className="text-sm font-bold text-ink">
                          Review & Work Experience
                        </h4>
                      </div>

                      <p className="text-sm leading-7 text-ink-2">
                        {review.reviewForCompany ?? "No review provided."}
                      </p>
                    </div>

                    {/* Management Suggestions */}
                    <div className="rounded-xl border border-line bg-paper p-4 sm:p-5">
                      <div className="mb-3 flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg text-accent-ink">
                          <ClipboardCheck size={17} />
                        </div>

                        <h4 className="text-sm font-bold text-ink">
                          Suggestions for Management
                        </h4>
                      </div>

                      <p className="text-sm leading-7 text-ink-2">
                        {review.adviceForManagement ??
                          "No suggestions provided."}
                      </p>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-line bg-sheet p-8 text-center shadow-card">
                <p className="font-medium text-ink">No reviews found</p>
                <p className="mt-1 text-sm text-ink-3">
                  Try adjusting your search or filters.
                </p>
              </div>
            )}
            {}

            {/* Pagination */}
            {pagination.totalItems > 0 && (
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => onPageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <p className="text-sm font-medium text-ink">
                  Page {pagination.page} of {pagination.totalPages}
                </p>

                <button
                  type="button"
                  onClick={() => onPageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
