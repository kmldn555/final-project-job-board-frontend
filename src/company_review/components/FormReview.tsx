import {
  ClipboardCheck,
  Gift,
  Handshake,
  Info,
  MessageSquareText,
  Scale,
  TrendingUp,
  UserCheck,
  Wallet,
  X,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { reviewSchema, type ReviewFormData } from "../schemas/reviewSchema";

type FormReviewProps = {
  onClose: () => void;
};

const reviewCategories = [
  {
    key: "culture",
    title: "Work Culture",
    description: "Team collaboration, transparency, and company values",
  },
  {
    key: "workLife",
    title: "Work-Life Balance",
    description: "Working hour flexibility, leave policies, and workload",
  },
  {
    key: "facilities",
    title: "Workplace Facilities & Benefits",
    description: "Insurance, work equipment, and operational benefits",
  },
  {
    key: "career",
    title: "Career Growth & Learning Opportunities",
    description: "Career advancement, mentoring, and training",
  },
] as const;

export default function FormReview({ onClose }: FormReviewProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      culture: 0,
      workLife: 0,
      facilities: 0,
      career: 0,
      salaryMin: "",
      salaryMax: "",
      experience: "",
      suggestions: "",
    },
  });

  const onSubmit = (data: ReviewFormData) => {
    const payload = {
      salaryMin: Number(data.salaryMin),
      salaryMax: Number(data.salaryMax),
      ratingCulture: data.culture,
      ratingWorkLife: data.workLife,
      ratingFacilities: data.facilities,
      ratingCareer: data.career,
      reviewForCompany: data.experience,
      adviceForManagement: data.suggestions,
    };

    console.log(payload);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-sheet shadow-2xl"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 bg-paper p-4 sm:p-6 lg:p-8">
          <div>
            <h1 className="text-xl font-bold text-ink sm:text-2xl">
              Write a Review for "Company Name"
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-ink-3">
              Share your work experience to help other candidates gain a better
              understanding of the company's work environment.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className=" shrink-0 rounded-lg p-2 text-ink-3 transition-colors hover:bg-line hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 space-y-8 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* Section 01 */}
          <section>
            <div className="mb-5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-widest text-accent-ink">
                  01 /
                </span>

                <h2 className="text-sm font-bold tracking-wide text-ink sm:text-base">
                  WORKPLACE RATINGS
                </h2>
              </div>

              <p className="mt-1 text-xs text-ink-3 sm:text-sm">
                Select the rating that best reflects your experience in each
                aspect.
              </p>
            </div>

            {/* Rating Cards */}
            <div className="space-y-3">
              {reviewCategories.map((category, index) => (
                <div
                  key={category.key}
                  className="rounded-xl border border-line bg-sheet p-4 transition-colors hover:border-accent/50 sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    {/* Category Information */}
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                        {index === 0 && <Handshake size={17} />}
                        {index === 1 && <Scale size={17} />}
                        {index === 2 && <Gift size={17} />}
                        {index === 3 && <TrendingUp size={17} />}
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-ink">
                          {category.title}
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-ink-3">
                          {category.description}
                        </p>
                      </div>
                    </div>

                    {/* Rating Options */}
                    <div className="grid grid-cols-5 gap-2 sm:flex sm:shrink-0 sm:gap-2">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => setValue(category.key, rating)}
                          className={`flex h-10 items-center justify-center rounded-lg border text-sm font-semibold transition-all sm:h-11 sm:w-11 ${
                            watch(category.key) === rating
                              ? "border-accent bg-accent-soft text-accent-ink"
                              : "border-line bg-paper text-ink-2 hover:border-accent hover:bg-accent-soft hover:text-accent-ink"
                          }`}
                        >
                          {rating}
                        </button>
                      ))}
                    </div>
                  </div>

                  {errors[category.key] && (
                    <p className="mt-2 text-xs text-red-500">
                      {errors[category.key]?.message}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Rating Helper */}
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-paper p-3">
              <Info size={15} className="mt-0.5 shrink-0 text-accent-ink" />

              <p className="text-xs leading-relaxed text-ink-3">
                Rate each aspect on a scale of 1 to 5 based on your experience.
                The higher the selected number, the more positively you rate
                that aspect.
              </p>
            </div>
          </section>

          {/* Section 02 */}
          <section>
            <div className="mb-5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-widest text-accent-ink">
                  02 /
                </span>

                <h2 className="text-sm font-bold tracking-wide text-ink sm:text-base">
                  EXPERIENCE DETAILS
                </h2>
              </div>

              <p className="mt-1 text-xs text-ink-3 sm:text-sm">
                Share your experience during your employment, including both
                positive aspects and challenges you encountered.
              </p>
            </div>

            <div className="space-y-5">
              {/* Salary */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
                  <Wallet size={16} className="text-accent-ink" />
                  Estimated Monthly Salary
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Minimum Salary */}
                  <div>
                    <label
                      htmlFor="salaryMin"
                      className="mb-1.5 block text-xs font-medium text-ink-2"
                    >
                      Minimum Salary
                    </label>

                    <div className="flex overflow-hidden rounded-xl border border-line transition-colors focus-within:border-accent">
                      <span className="flex items-center border-r border-line bg-paper px-3 text-sm font-semibold text-ink-2">
                        Rp
                      </span>

                      <input
                        id="salaryMin"
                        type="text"
                        inputMode="numeric"
                        {...register("salaryMin")}
                        placeholder="12000000"
                        className="min-w-0 flex-1 bg-sheet px-3 py-3 text-sm text-ink outline-none placeholder:text-ink-3"
                      />
                    </div>
                    {errors.salaryMin && (
                      <p className="mt-2 text-xs text-red-500">
                        {errors.salaryMin?.message}
                      </p>
                    )}
                  </div>

                  {/* Maximum Salary */}
                  <div>
                    <label
                      htmlFor="salaryMax"
                      className="mb-1.5 block text-xs font-medium text-ink-2"
                    >
                      Maximum Salary
                    </label>

                    <div className="flex overflow-hidden rounded-xl border border-line transition-colors focus-within:border-accent">
                      <span className="flex items-center border-r border-line bg-paper px-3 text-sm font-semibold text-ink-2">
                        Rp
                      </span>

                      <input
                        id="salaryMax"
                        type="text"
                        inputMode="numeric"
                        {...register("salaryMax")}
                        placeholder="15000000"
                        className="min-w-0 flex-1 bg-sheet px-3 py-3 text-sm text-ink outline-none placeholder:text-ink-3"
                      />
                    </div>
                    {errors.salaryMax && (
                      <p className="mt-2 text-xs text-red-500">
                        {errors.salaryMax.message}
                      </p>
                    )}
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-ink-3">
                  Enter your estimated monthly salary range. Salary information
                  will be displayed anonymously.
                </p>
              </div>

              {/* Experience */}
              <div>
                <label
                  htmlFor="experience"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink"
                >
                  <MessageSquareText size={16} className="text-accent-ink" />
                  Work Experience Review
                </label>

                <textarea
                  id="experience"
                  {...register("experience")}
                  rows={4}
                  placeholder="Share your experience working at this company, including what you enjoyed and any challenges you encountered..."
                  className="w-full resize-y rounded-xl border border-line bg-sheet px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                />
                {errors.experience && (
                  <p className="mt-2 text-xs text-red-500">
                    {errors.experience.message}
                  </p>
                )}
              </div>

              {/* Management Suggestions */}
              <div>
                <label
                  htmlFor="suggestions"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink"
                >
                  <ClipboardCheck size={16} className="text-accent-ink" />
                  Suggestions for Management
                </label>

                <textarea
                  id="suggestions"
                  {...register("suggestions")}
                  rows={4}
                  placeholder="What improvements would you suggest to help the company create a better work environment?"
                  className="w-full resize-y rounded-xl border border-line bg-sheet px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-accent"
                />

                {errors.suggestions && (
                  <p className="mt-2 text-xs text-red-500">
                    {errors.suggestions.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Confirmation */}
          <div className="flex items-start gap-3 rounded-xl border border-line bg-paper p-4">
            <UserCheck size={19} className="mt-0.5 shrink-0 text-accent-ink" />

            <p className="text-xs leading-relaxed text-ink-2 sm:text-sm">
              By submitting this review, you confirm that it is based on your
              actual experience and agree to its publication while maintaining
              the confidentiality of your identity.
            </p>
          </div>
        </div>
        {/* Form Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-line bg-paper p-4 sm:flex-row sm:justify-end sm:p-6">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-line bg-sheet px-5 py-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="w-full rounded-xl px-5 py-3 sm:w-auto text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent bg-accent font-bold text-ink hover:bg-accent-ink shadow-sm hover:text-white transition"
          >
            Submit Review
          </button>
        </div>
      </form>
    </div>
  );
}
