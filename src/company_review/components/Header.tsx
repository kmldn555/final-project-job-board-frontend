import {
  Building2,
  Gift,
  Globe,
  Handshake,
  MapPin,
  MessageSquarePlus,
  Phone,
  Scale,
  ShieldCheck,
  Star,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import type { Company, CompanyReviewSummary } from "../types/reviewTypes";
import FormReview from "./FormReview";

const reviewCategories = [
  {
    icon: Handshake,
    title: "WORK CULTURE",
    rating: "avgRatingCulture",
    description: "Collaborative & Supportive",
  },
  {
    icon: Scale,
    title: "WORK-LIFE BALANCE",
    rating: "avgRatingWorkLife",
    description: "Flexibility & Regular Working Hours",
  },
  {
    icon: Gift,
    title: "FACILITIES & BENEFITS",
    rating: "avgRatingFacilities",
    description: "Comprehensive Insurance & Benefits",
  },
  {
    icon: TrendingUp,
    title: "CAREER GROWTH",
    rating: "avgRatingCareer",
    description: "Mentorship & Professional Development",
  },
] as const;

interface HeaderProps {
  company: Company;
  summary: CompanyReviewSummary;
}
export default function Header({ company, summary }: HeaderProps) {
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  return (
    <div className="min-w-0 space-y-5 bg-paper p-4 sm:space-y-6 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-300 space-y-5 sm:space-y-6">
        {/* Privacy Banner */}
        <div className="flex flex-col gap-2 rounded-xl border border-line bg-sheet p-4 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex shrink-0 items-center gap-2 text-ink">
            <ShieldCheck size={20} className="shrink-0 text-accent-ink" />

            <span className="text-sm font-semibold">Your Privacy Matters:</span>
          </div>

          <p className="text-xs leading-relaxed text-ink-3 sm:text-sm">
            Your personal identity remains protected, and reviews are displayed
            based on job positions.
          </p>
        </div>

        {/* Company Profile */}
        <section className="rounded-2xl border border-line bg-sheet p-4 shadow-card sm:p-6 lg:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            {/* Company Image */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
              <Building2 size={32} />
            </div>

            {/* Company Information */}
            <div className="min-w-0 flex-1">
              {/* Company Name */}
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-ink sm:text-xl">
                  {company.name}
                </h1>
              </div>

              {/* Company Description */}
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-ink-3 sm:text-sm">
                {company.description}
              </p>

              {/* Company Details */}
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-3 text-xs text-ink-2 sm:mt-5 sm:gap-x-5 sm:text-sm">
                <div className="flex items-center gap-2">
                  <Star
                    size={16}
                    className="shrink-0 fill-accent text-accent"
                  />
                  <span>
                    {summary.overallRating.toFixed(1)} ({summary.totalReviews}{" "}
                    reviews)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin size={16} className="shrink-0 text-ink-3" />
                  <span>{company.city ?? "Not Provided"}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Phone size={16} className="shrink-0 text-ink-3" />
                  <span>{company.phone ?? "Not Provided"}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Globe size={16} className="shrink-0 text-ink-3" />
                  <span>{company.website ?? "Not Provided"}</span>
                </div>
              </div>
            </div>

            {/* Write Review Button */}
            <div className="mt-5 sm:mt-0">
              <button
                type="button"
                onClick={() => setIsReviewOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent bg-accent font-bold text-ink hover:bg-accent-ink shadow-sm hover:text-white transition"
              >
                <MessageSquarePlus size={17} />
                Write a Review
              </button>
            </div>
          </div>

          {isReviewOpen && (
            <FormReview onClose={() => setIsReviewOpen(false)} />
          )}
        </section>

        {/* Review Summary */}
        <section>
          {/* Section Heading */}
          <div className="mb-4">
            <h2 className="text-xl font-bold text-ink sm:text-2xl">
              Review Summary
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-ink-3 sm:text-sm">
              Ratings based on employees' experiences across various aspects.
            </p>
          </div>

          {/* Review Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {reviewCategories.map((category) => {
              const Icon = category.icon;
              const rating = summary[category.rating];

              return (
                <div
                  key={category.title}
                  className="min-w-0 rounded-xl border border-line bg-sheet p-4 shadow-card transition-shadow hover:shadow-lg sm:p-5"
                >
                  {/* Category Header */}
                  <div className="flex min-h-10 items-start gap-2">
                    {/* Category Icon */}
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                      <Icon size={19} />
                    </div>

                    {/* Category Title */}
                    <h3 className="pt-1 text-xs font-bold leading-relaxed text-ink-2 sm:text-sm">
                      {category.title}
                    </h3>
                  </div>

                  {/* Rating */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold tabular-nums text-ink">
                        {rating.toFixed(1)}
                      </span>

                      <span className="text-xs text-ink-3">/ 5</span>
                    </div>

                    {/* Rating Stars */}
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, index) => {
                        const filled = rating - index;

                        return (
                          <span key={index} className="relative">
                            <Star size={14} className="text-line" />

                            {filled >= 1 && (
                              <Star
                                size={14}
                                className="absolute inset-0 fill-accent text-accent"
                              />
                            )}

                            {filled > 0 && filled < 1 && (
                              <span
                                className="absolute inset-0 overflow-hidden"
                                style={{ width: "50%" }}
                              >
                                <Star
                                  size={14}
                                  className="max-w-none fill-accent text-accent"
                                />
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="mt-2 text-xs leading-relaxed text-ink-3">
                    {category.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
