import {
  useStartUserAssessment,
  useUserAssessmentDetail,
} from "@/skill_assessment/hooks/user/useSkillAssessment";
import { ArrowLeft, Award, CheckCircle2, X } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";

// Assessment Detail Page
export default function AssessmentDetailPage() {
  const { assessmentId } = useParams<{ assessmentId: string }>();

  const navigate = useNavigate();
  const startAssessmentMutation = useStartUserAssessment();

  const {
    data: assessment,
    isPending,
    isError,
    error,
  } = useUserAssessmentDetail(assessmentId ?? "");

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleStartAssessment = () => {
    if (!assessment || !assessmentId) return;

    startAssessmentMutation.mutate(assessmentId, {
      onSuccess: (response) => {
        setIsModalOpen(false);

        navigate(`/assessment-workspace/${response.data.attempt.id}`);
      },
    });
  };

  if (isPending) {
    return (
      <div className="p-8 text-center text-ink-3">Loading assessment...</div>
    );
  }

  if (isError || !assessment) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper p-8">
        <p className="font-semibold text-ink">
          {error instanceof Error ? error.message : "Assessment not found."}
        </p>

        <button
          type="button"
          onClick={() => window.history.back()}
          className="text-sm font-semibold text-accent-ink hover:underline"
        >
          Back to Assessments
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen min-w-0 bg-paper p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-250 space-y-6">
        {/* Back Navigation */}
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-3 transition-colors hover:text-ink"
        >
          <ArrowLeft size={18} />
          Back to Assessments
        </button>

        {/* Assessment Header */}
        <section className="rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {/* Badge Icon */}
            <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-accent-soft sm:size-28">
              {assessment.badgeIconUrl ? (
                <img
                  src={assessment.badgeIconUrl}
                  alt={`${assessment.title} badge`}
                  className="size-full object-contain p-3"
                />
              ) : (
                <Award size={52} className="text-accent-ink" />
              )}
            </div>

            {/* Assessment Information */}
            <div className="min-w-0 flex-1">
              <p className="mb-2 text-sm font-semibold text-accent-ink">
                {assessment.skillName}
              </p>

              <h1 className="text-2xl font-bold leading-tight text-ink sm:text-3xl">
                {assessment.title}
              </h1>
            </div>

            {/* Passing Score */}
            <div className="shrink-0 rounded-xl border border-line bg-paper p-4 sm:min-w-40">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-3">
                Passing Score
              </p>

              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold tabular-nums text-ink">
                  75
                </span>
                <span className="text-sm font-medium text-ink-3">/ 100</span>
              </div>

              <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-ink-3">
                <CheckCircle2 size={14} className="text-accent-ink" />
                Minimum score to pass
              </div>
            </div>
          </div>

          {/* Description */}
          {assessment.description && (
            <div className="mt-7 border-t border-line pt-6">
              <h2 className="mb-2 text-base font-bold text-ink">
                About This Assessment
              </h2>

              <p className="text-sm leading-7 text-ink-3">
                {assessment.description}
              </p>
            </div>
          )}

          {/* Start Assessment Button */}
          <div className="mt-7 flex justify-end border-t border-line pt-6">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="w-full rounded-xl bg-accent px-6 py-3 text-sm font-bold text-ink shadow-sm transition hover:bg-accent-ink hover:text-white sm:w-auto"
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
        isLoading={startAssessmentMutation.isPending}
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
      <div className="w-full max-w-md rounded-2xl border border-line bg-sheet p-6 shadow-card">
        {/* Modal Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-ink">Ready to Start?</h2>

            <p className="mt-1 text-sm leading-relaxed text-ink-3">
              Your 30-minute timer will start immediately after you click the
              Start Assessment button.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close modal"
            className="rounded-lg p-2 text-ink-3 transition-colors hover:bg-paper hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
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
            className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:bg-accent-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? "Starting..." : "Start Assessment"}
          </button>
        </div>
      </div>
    </div>
  );
}
