import { useUserAssessmentResult } from "@/skill_assessment/hooks/user/useSkillAssessment";
import { ArrowLeft, Award, ExternalLink, ShieldCheck } from "lucide-react";
import { useNavigate, useParams } from "react-router";

// Assessment Result Page
export default function AssessmentResultPage() {
  const navigate = useNavigate();

  const { attemptId } = useParams<{ attemptId: string }>();

  const {
    data: resultResponse,
    isPending,
    isError,
  } = useUserAssessmentResult(attemptId ?? "");

  const result = resultResponse?.data;

  if (isPending) {
    return <div>Loading assessment result...</div>;
  }

  if (isError || !result) {
    return <div>Failed to load assessment result.</div>;
  }

  const formattedDate = new Date(result.submittedAt).toLocaleDateString(
    "en-US",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );

  const certificate = result.certificate;

  return (
    <div className="min-h-screen min-w-0 bg-paper p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-250 space-y-6">
        {/* Back Navigation */}
        <button
          type="button"
          onClick={() => navigate("/assessment-history")}
          className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-ink-3 transition-colors hover:text-ink"
        >
          <ArrowLeft size={18} />
          Back to Assessment History
        </button>

        {/* Assessment Result */}
        <section className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-card">
          {/* Result Header */}
          <div className="px-5 py-10 sm:px-8 sm:py-12">
            <div className="mx-auto flex max-w-xl flex-col items-center text-center">
              {/* Status */}
              <div
                className={`inline-flex items-center rounded-full border px-5 py-2 text-sm font-bold tracking-wide ${
                  result.isPassed
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {result.isPassed ? "PASSED" : "FAILED"}
              </div>

              {/* Score */}
              <div className="mt-7 flex items-baseline gap-2">
                <span
                  className={`text-7xl font-bold tabular-nums tracking-tight sm:text-8xl ${
                    result.isPassed ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  {result.score}
                </span>

                <span className="text-2xl font-semibold text-ink-3">/ 100</span>
              </div>

              {/* Result Title */}
              <h1 className="mt-5 text-2xl font-bold text-ink sm:text-3xl">
                {result.isPassed
                  ? "Assessment Completed!"
                  : "Assessment Not Passed"}
              </h1>

              {/* Result Description */}
              <p className="mt-3 max-w-md text-sm leading-6 text-ink-3">
                {result.isPassed
                  ? "You have successfully passed this assessment."
                  : "You did not reach the required score. Keep practicing and try again!"}
              </p>
            </div>
          </div>

          {/* Assessment Information */}
          <div className="border-t border-line bg-paper/50 px-5 py-7 sm:px-8 sm:py-8">
            {/* Assessment Title */}
            <div className="mb-6 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-3">
                Assessment Information
              </p>

              <h2 className="mt-2 text-xl font-bold text-ink sm:text-2xl">
                {result.title}
              </h2>
            </div>

            {/* Result Metadata */}
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
              {/* Passing Score */}
              <div className="flex flex-col items-center justify-center gap-2 bg-sheet px-3 py-5 text-center">
                <p className="text-xl font-bold tabular-nums text-ink sm:text-2xl">
                  {result.passingScore}
                  <span className="ml-1 text-sm font-medium text-ink-3">
                    / 100
                  </span>
                </p>
                <p className="text-xs font-medium text-ink-3">Passing Score</p>
              </div>

              {/* Submitted At */}
              <div className="flex flex-col items-center justify-center gap-2 bg-sheet px-3 py-5 text-center">
                <p className="text-xl font-bold text-ink sm:text-2xl">
                  {formattedDate}
                </p>
                <p className="text-xs font-medium text-ink-3">Submitted At</p>
              </div>

              {/* Correct Answers */}
              <div className="flex flex-col items-center justify-center gap-2 bg-sheet px-3 py-5 text-center">
                <p className="text-xl font-bold tabular-nums text-emerald-600 sm:text-2xl">
                  {result.correctCount}
                </p>
                <p className="text-xs font-medium text-ink-3">
                  Correct Answers
                </p>
              </div>

              {/* Incorrect Answers */}
              <div className="flex flex-col items-center justify-center gap-2 bg-sheet px-3 py-5 text-center">
                <p className="text-xl font-bold tabular-nums text-red-500 sm:text-2xl">
                  {result.incorrectCount}
                </p>
                <p className="text-xs font-medium text-ink-3">
                  Incorrect Answers
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Certificate Card */}
        {result.isPassed && certificate && (
          <section className="overflow-hidden rounded-2xl border border-line bg-sheet shadow-card">
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              {/* Certificate Information */}
              <div className="flex items-start gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
                  <Award size={30} />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-ink">
                      Your Certificate
                    </h2>

                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      <ShieldCheck size={13} />
                      Earned
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-ink-3">
                    Congratulations! Your achievement certificate is ready.
                  </p>

                  <div className="mt-3">
                    <p className="text-xs font-medium uppercase tracking-wider text-ink-3">
                      Certificate ID
                    </p>

                    <p className="mt-1 break-all font-mono text-sm font-semibold text-ink">
                      {certificate.certificateCode}
                    </p>
                  </div>
                </div>
              </div>

              {/* View Certificate */}
              {certificate.certificateUrl ? (
                <a
                  href={certificate.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-2"
                >
                  View Certificate
                  <ExternalLink size={16} />
                </a>
              ) : (
                <p className="text-sm font-medium text-amber-700">
                  Certificate PDF is not available yet.
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
