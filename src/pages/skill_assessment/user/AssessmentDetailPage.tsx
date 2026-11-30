import { ArrowLeft, Award, CheckCircle2, X } from "lucide-react";
import { useState } from "react";

// Assessment Type
type Assessment = {
  id: string;
  title: string;
  skillName: string;
  description: string;
  badgeName: string;
  badgeIconUrl: string;
  questionsCount: number;
  duration: number;
  passingScore: number;
};

// Mock Data
const mockAssessment: Assessment = {
  id: "1",
  title: "Frontend Developer Assessment",
  skillName: "Frontend Development",
  description:
    "Test your knowledge of frontend development, including HTML, CSS, JavaScript, and React. This assessment evaluates your understanding of essential frontend concepts and practices.",
  badgeName: "Frontend Developer",
  badgeIconUrl: "",
  questionsCount: 25,
  duration: 30,
  passingScore: 75,
};

// Assessment Detail Page
export default function AssessmentDetailPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const assessment = mockAssessment;

  const handleStartAssessment = async () => {
    try {
      setIsStarting(true);
      console.log("Starting assessment:", assessment.id);

      // Temporary placeholder
      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to start assessment:", error);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="min-h-screen min-w-0 bg-[#f4f7fb] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1000px] space-y-6">
        {/* Back Navigation */}
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#526a85] transition-colors hover:text-[#0b1f3a]"
        >
          <ArrowLeft size={18} />
          Back to Assessments
        </button>

        {/* Assessment Header */}
        <section className="rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-5 shadow-card sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {/* Badge Icon */}
            <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#dbe4ee] bg-[#fff5d6] sm:size-28">
              {assessment.badgeIconUrl ? (
                <img
                  src={assessment.badgeIconUrl}
                  alt={`${assessment.badgeName} badge`}
                  className="size-full object-contain p-3"
                />
              ) : (
                <Award size={52} className="text-[#8a5a00]" />
              )}
            </div>

            {/* Assessment Information */}
            <div className="min-w-0 flex-1">
              <p className="mb-2 text-sm font-semibold text-[#8a5a00]">
                {assessment.skillName}
              </p>

              <h1 className="text-2xl font-bold leading-tight text-[#0b1f3a] sm:text-3xl">
                {assessment.title}
              </h1>

              {/* Badge Name */}
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-[#fff5d6] px-3 py-1.5">
                <Award size={15} className="text-[#8a5a00]" />
                <span className="text-sm font-semibold text-[#8a5a00]">
                  {assessment.badgeName}
                </span>
              </div>
            </div>

            {/* Passing Score */}
            <div className="shrink-0 rounded-xl border border-[#dbe4ee] bg-[#f4f7fb] p-4 sm:min-w-40">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#526a85]">
                Passing Score
              </p>

              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold tabular-nums text-[#0b1f3a]">
                  {assessment.passingScore}
                </span>
                <span className="text-sm font-medium text-[#526a85]">/ 100</span>
              </div>

              <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#526a85]">
                <CheckCircle2 size={14} className="text-[#8a5a00]" />
                Minimum score to pass
              </div>
            </div>
          </div>

          {/* Description */}
          {assessment.description && (
            <div className="mt-7 border-t border-[#dbe4ee] pt-6">
              <h2 className="mb-2 text-base font-bold text-[#0b1f3a]">
                About This Assessment
              </h2>

              <p className="text-sm leading-7 text-[#526a85]">
                {assessment.description}
              </p>
            </div>
          )}

          {/* Start Assessment Button */}
          <div className="mt-7 flex justify-end border-t border-[#dbe4ee] pt-6">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="w-full rounded-xl  px-6 py-3 text-sm sm:w-auto bg-[#f5b301] font-bold text-[#0b1f3a] hover:bg-[#f5b301]-ink shadow-sm hover:text-white transition"
            >
              Start Assessment
            </button>
          </div>
        </section>
      </div>

      {/* Confirmation Modal */}
      <StartAssessmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleStartAssessment}
        isLoading={isStarting}
      />
    </div>
  );
}

// Start Assessment Modal
type StartAssessmentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
};

function StartAssessmentModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: StartAssessmentModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-6 shadow-card">
        {/* Modal Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0b1f3a]">Ready to Start?</h2>

            <p className="mt-1 text-sm leading-relaxed text-[#526a85]">
              Your 30-minute timer will start immediately after you click the
              Start Assessment button.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close modal"
            className="rounded-lg p-2 text-[#526a85] transition-colors hover:bg-[#f4f7fb] hover:text-[#0b1f3a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-xl border border-[#dbe4ee] px-5 py-2.5 text-sm font-semibold text-[#1b3a5c] transition-colors hover:bg-[#f4f7fb] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="rounded-xl bg-[#f5b301] px-5 py-2.5 text-sm font-bold text-[#0b1f3a] hover:bg-[#f5b301]-ink shadow-sm hover:text-white transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? "Starting..." : "Start Assessment"}
          </button>
        </div>
      </div>
    </div>
  );
}
