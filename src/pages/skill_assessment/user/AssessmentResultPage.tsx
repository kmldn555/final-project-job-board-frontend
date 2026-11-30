import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Download,
  ExternalLink,
} from "lucide-react";

// Assessment Result Type
type AssessmentResult = {
  id: string;
  title: string;
  skillName: string;
  score: number;
  passingScore: number;
  isPassed: boolean;
  submittedAt: string;
  certificate?: {
    certificateCode: string;
    certificateUrl: string;
    issuedAt: string;
  } | null;
};

// Mock Data
const mockResult: AssessmentResult = {
  id: "1",
  title: "Frontend Developer Assessment",
  skillName: "Frontend Development",
  score: 88,
  passingScore: 75,
  isPassed: true,
  submittedAt: "2026-11-29T14:30:00",
  certificate: {
    certificateCode: "CERT-2026-XXXX",
    certificateUrl: "",
    issuedAt: "2026-11-29T14:30:00",
  },
};

// Assessment Result Page
export default function AssessmentResultPage() {
  const result = mockResult;

  const formattedDate = new Date(result.submittedAt).toLocaleDateString(
    "en-US",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );

  const handleDownloadCertificate = () => {
    console.log(
      "Downloading certificate:",
      result.certificate?.certificateCode,
    );

    // Temporary placeholder
  };

  const handleVerifyCertificate = () => {
    console.log("Verifying certificate:", result.certificate?.certificateCode);

    // Temporary placeholder
  };

  return (
    <div className="min-h-screen min-w-0 bg-paper p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1000px] space-y-6">
        {/* Back Navigation */}
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-3 transition-colors hover:text-ink"
        >
          <ArrowLeft size={18} />
          Back to Assessment History
        </button>

        {/* Assessment Result */}
        <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-8">
          {/* Result Header */}
          <div className="flex flex-col items-center text-center">
            {/* Status */}
            <div
              className={`inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-bold ${
                result.isPassed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {result.isPassed ? "PASSED" : "FAILED"}
            </div>

            {/* Score */}
            <div className="mt-5 flex items-baseline gap-1">
              <span
                className={`text-5xl font-bold tabular-nums sm:text-6xl ${
                  result.isPassed ? "text-emerald-600" : "text-red-500"
                }`}
              >
                {result.score}
              </span>

              <span className="text-xl font-semibold text-ink-3">/ 100</span>
            </div>

            {/* Result Title */}
            <h1 className="mt-4 text-2xl font-bold text-ink sm:text-3xl">
              {result.isPassed
                ? "Assessment Completed!"
                : "Assessment Not Passed"}
            </h1>

            {/* Result Description */}
            <p className="mt-2 max-w-md text-sm leading-6 text-ink-3">
              {result.isPassed
                ? "You have successfully passed this assessment."
                : "You did not reach the required score. Keep practicing and try again!"}
            </p>
          </div>

          {/* Assessment Information */}
          <div className="mt-8 border-t border-line pt-6">
            <h2 className="text-lg font-bold text-ink">{result.title}</h2>

            {/* Result Metadata */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Passing Score */}
              <div className="rounded-xl border border-line bg-paper p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-3">
                  Passing Score
                </p>

                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-bold tabular-nums text-ink">
                    {result.passingScore}
                  </span>

                  <span className="text-sm font-medium text-ink-3">/ 100</span>
                </div>
              </div>

              {/* Submitted At */}
              <div className="rounded-xl border border-line bg-paper p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-3">
                  Submitted At
                </p>

                <p className="mt-2 text-xl font-bold text-ink">
                  {formattedDate}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Certificate Section */}
        {result.isPassed && result.certificate && (
          <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-8">
            {/* Certificate Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {/* Certificate Icon */}
              <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl border border-accent/30 bg-accent-soft">
                <Award size={42} className="text-accent-ink" />
              </div>

              {/* Certificate Information */}
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-ink">
                  Certificate of Achievement
                </h2>

                <div className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
                  <BadgeCheck size={17} />
                  Certificate Issued
                </div>

                <p className="mt-1 text-sm text-ink-3">{result.skillName}</p>
              </div>
            </div>

            {/* Certificate ID */}
            <div className="mt-6 rounded-xl border border-line bg-paper p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-3">
                Certificate ID
              </p>

              <p className="mt-2 break-all text-sm font-bold text-ink">
                {result.certificate.certificateCode}
              </p>
            </div>

            {/* Certificate Actions */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {/* Download Certificate */}
              <button
                type="button"
                onClick={handleDownloadCertificate}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-ink shadow-sm transition hover:bg-accent-ink hover:text-white sm:flex-1"
              >
                <Download size={18} />
                Download Certificate
              </button>

              {/* Verify Certificate */}
              <button
                type="button"
                onClick={handleVerifyCertificate}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line px-6 py-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper sm:flex-1"
              >
                <ExternalLink size={18} />
                Verify Certificate
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
