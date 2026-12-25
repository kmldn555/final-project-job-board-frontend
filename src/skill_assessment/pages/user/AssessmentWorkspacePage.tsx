import CertificatePDF from "@/skill_assessment/components/user/certificatePDF";
import { useUploadCertificate } from "@/skill_assessment/hooks/user/useCertificate";
import { useSaveAssessmentQueue } from "@/skill_assessment/hooks/user/useSaveAssessmentQueue";
import {
  useSubmitAssessment,
  useUserAssessmentWorkspace,
} from "@/skill_assessment/hooks/user/useSkillAssessment";
import { pdf } from "@react-pdf/renderer";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Save,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";

// ============================================
// TYPES
// ============================================

type SelectedAnswers = Record<string, string>;

// ============================================
// HELPER FUNCTIONS
// ============================================

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
};

// ============================================
// MAIN PAGE
// ============================================

export default function AssessmentWorkspacePage() {
  const navigate = useNavigate();

  const { attemptId = "" } = useParams<{ attemptId: string }>();

  const {
    data: workspace,
    isPending,
    isError,
    error,
  } = useUserAssessmentWorkspace(attemptId);

  const assessmentId = workspace?.assessment.id;

  const assessmentDetailPath = assessmentId
    ? `/assessment-detail/${assessmentId}`
    : "/";

  const { saveAnswer, retrySave, saveStatus } =
    useSaveAssessmentQueue(attemptId);

  const submitAssessmentMutation = useSubmitAssessment();

  const uploadCertificateMutation = useUploadCertificate();

  const isSubmittingRef = useRef(false);

  // ------------------------------------------
  // QUESTION STATE
  // ------------------------------------------

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const [selectedAnswers, setSelectedAnswers] = useState<SelectedAnswers>({});

  const isAnswersInitialized = useRef(false);

  useEffect(() => {
    if (!workspace || isAnswersInitialized.current) return;

    const savedAnswers = Object.fromEntries(
      workspace.answers.map((answer) => [
        answer.questionId,
        answer.selectedOptionId,
      ]),
    );

    setSelectedAnswers(savedAnswers);
    isAnswersInitialized.current = true;
  }, [workspace]);

  // ------------------------------------------
  // TIMER STATE
  // ------------------------------------------

  const expiresAt = workspace
    ? new Date(workspace.attempt.expiresAt).getTime()
    : 0;

  const [currentTime, setCurrentTime] = useState(Date.now());

  const [isSubmitted, setIsSubmitted] = useState(false);

  const remainingSeconds = Math.max(
    0,
    Math.ceil((expiresAt - currentTime) / 1000),
  );

  useEffect(() => {
    if (!workspace) return;

    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [workspace]);

  // ------------------------------------------
  // DIALOG STATE
  // ------------------------------------------

  const [showExitDialog, setShowExitDialog] = useState(false);

  const [showSubmitDialog, setShowSubmitDialog] = useState(false);

  // ------------------------------------------
  // CURRENT QUESTION
  // ------------------------------------------

  const answeredCount = Object.keys(selectedAnswers).length;

  const isFirstQuestion = currentQuestionIndex === 0;

  // ============================================
  // ANSWER HANDLERS
  // ============================================

  // Update the selected answer and save it to the server.
  const handleSelectAnswer = (questionId: string, optionId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));

    saveAnswer(questionId, optionId);
  };

  // Retry saving an answer if the previous request failed.
  const handleRetrySave = () => {
    retrySave();
  };

  // ============================================
  // QUESTION NAVIGATION
  // ============================================

  // Go to the previous question.
  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((previous) => previous - 1);
    }
  };

  // Go to the next question.
  const handleNext = () => {
    setCurrentQuestionIndex((previous) => previous + 1);
  };

  // Navigate directly to a selected question.
  const handleNavigateQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  // ============================================
  // SUBMIT HANDLER
  // ============================================

  // Submit the assessment and navigate to the result page.
  // Submit assessment, generate certificate PDF if passed, and navigate to result.
  const handleSubmitAssessment = async () => {
    if (isSubmittingRef.current || isSubmitted) return;

    isSubmittingRef.current = true;
    setIsSubmitted(true);
    setShowSubmitDialog(false);

    try {
      const response = await submitAssessmentMutation.mutateAsync(attemptId);

      const result = response.data;
      const certificate = result.certificate;

      // Generate and upload certificate only if the assessment is passed.
      if (result.isPassed && certificate) {
        try {
          const pdfBlob = await pdf(
            <CertificatePDF
              recipientName={certificate.recipientName}
              assessmentName={certificate.assessmentName}
              certificateCode={certificate.certificateCode}
              passDate={result.passDate}
            />,
          ).toBlob();

          const pdfFile = new File(
            [pdfBlob],
            `${certificate.certificateCode}.pdf`,
            {
              type: "application/pdf",
            },
          );

          await uploadCertificateMutation.mutateAsync({
            certificateId: certificate.id,
            file: pdfFile,
          });
        } catch (error) {
          // Certificate upload failure must not block assessment result navigation.
          console.error("Failed to generate or upload certificate:", error);
        }
      }

      navigate(`/assessment-result/${attemptId}`, {
        replace: true,
        state: {
          result,
        },
      });
    } catch {
      // Reset submission state only when assessment submission fails.
      isSubmittingRef.current = false;
      setIsSubmitted(false);
    }
  };

  // Confirm the assessment submission.
  const handleConfirmSubmit = () => {
    void handleSubmitAssessment();
  };

  // ============================================
  // EXIT HANDLER
  // ============================================

  // Close the dialog and return to the assessment detail page.
  const handleConfirmExit = () => {
    setShowExitDialog(false);

    if (!assessmentId) return;

    navigate(assessmentDetailPath, { replace: true });
  };

  // ============================================
  // SAVE STATUS
  // ============================================

  // Display the current answer-saving status.
  const renderSaveStatus = () => {
    if (saveStatus === "saving") {
      return (
        <div className="flex items-center gap-1.5 text-xs text-text-ink-3">
          <Save size={14} className="animate-pulse" />
          Saving...
        </div>
      );
    }

    if (saveStatus === "failed") {
      return (
        <button
          type="button"
          onClick={handleRetrySave}
          className="flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700"
        >
          <AlertCircle size={14} />
          Failed to save. Retry
        </button>
      );
    }

    return (
      <div className="flex items-center gap-1.5 text-xs text-emerald-600">
        <Check size={14} />
        All changes saved
      </div>
    );
  };

  // ============================================
  // RENDER
  // ============================================

  if (isPending) {
    return (
      <div className="p-8 text-center text-ink-3">
        Loading assessment workspace...
      </div>
    );
  }

  if (isError || !workspace) {
    return (
      <div className="p-8 text-center text-ink">
        {error instanceof Error
          ? error.message
          : "Failed to load assessment workspace."}
      </div>
    );
  }

  const questions = workspace.assessment.questions;

  const currentQuestion = questions[currentQuestionIndex];

  const totalQuestions = questions.length;

  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  return (
    <div className="min-h-screen bg-paper">
      {/* ======================================
          HEADER
      ====================================== */}

      <header className="border-b border-line bg-sheet">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            {/* Exit Button */}

            <button
              type="button"
              onClick={() => setShowExitDialog(true)}
              className="inline-flex items-center gap-2 text-sm font-medium text-text-ink-2 transition-colors hover:text-ink"
            >
              <ArrowLeft size={18} />
              Exit
            </button>
          </div>

          {/* Assessment Title and Timer */}

          <div className=" flex items-center justify-between gap-2 mt-5">
            <div>
              <h1 className="text-xl font-bold text-ink sm:text-2xl">
                {workspace.assessment.title}
              </h1>
              <p className=" mt-1 text-sm text-text-ink-3">
                {workspace.assessment.skillName}
              </p>
            </div>

            {/* Remaining Time */}

            <div className="flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2">
              <Clock3 size={17} className="text-text-ink-2" />

              <span className="text-sm font-semibold tabular-nums text-ink">
                {formatTime(remainingSeconds)}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ======================================
          MAIN CONTENT
      ====================================== */}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(260px,1fr)]">
          {/* ==================================
              LEFT: QUESTION CARD
          ================================== */}

          <section className="min-w-0 rounded-2xl border border-line bg-sheet p-5 shadow-card sm:p-7">
            {/* Question Number and Points */}

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Question {currentQuestionIndex + 1} of {totalQuestions}
                </p>
              </div>

              <span className="rounded-md bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-ink">
                4 Points
              </span>
            </div>

            {/* Question and Answer Options */}

            <div className="mt-7">
              <h2 className="text-base font-semibold leading-relaxed text-ink sm:text-lg">
                {currentQuestion.questionText}
              </h2>

              {/* Answer Options */}

              <div className="mt-6 space-y-3">
                {currentQuestion.options.map((option) => {
                  const isSelected =
                    selectedAnswers[currentQuestion.id] === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={isSubmitted || remainingSeconds === 0}
                      aria-pressed={isSelected}
                      onClick={() =>
                        handleSelectAnswer(currentQuestion.id, option.id)
                      }
                      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-all duration-200 ${
                        isSelected
                          ? "border-accent bg-accent-soft"
                          : "border-line bg-sheet hover:border-accent/60 hover:bg-paper"
                      }`}
                    >
                      {/* Selection Indicator */}

                      <span
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-ink bg-ink"
                            : "border-slate-300 bg-sheet"
                        }`}
                      >
                        {isSelected && (
                          <span className="size-2 rounded-full bg-white" />
                        )}
                      </span>

                      {/* Option Label and Text */}

                      <span className="min-w-0 flex-1">
                        <span className="mr-2 font-semibold text-text-ink-2">
                          {option.label}.
                        </span>

                        <span className="text-sm leading-relaxed text-text-ink-2">
                          {option.optionText}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Answer Save Status */}

            <div className="mt-6 flex min-h-5 items-center justify-end">
              {renderSaveStatus()}
            </div>

            {/* Previous and Next Buttons */}

            <div className="mt-5 flex items-center justify-between border-t border-line pt-5">
              <button
                type="button"
                disabled={isFirstQuestion || remainingSeconds === 0}
                onClick={handlePrevious}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-text-ink-2 transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                type="button"
                disabled={isLastQuestion || remainingSeconds === 0}
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </section>

          {/* ==================================
              RIGHT: QUESTION NAVIGATOR
          ================================== */}

          <aside className="min-w-0 rounded-2xl border border-line bg-sheet p-5 shadow-card">
            {/* Navigator Title and Description */}

            <div>
              <h2 className="font-semibold text-ink">Question Navigator</h2>

              <p className="mt-1 text-xs text-text-ink-3">
                Select a question to navigate
              </p>
            </div>

            {/* Question Number Grid */}

            <div className="mt-5 grid grid-cols-5 gap-2">
              {questions.map((question, index) => {
                const isActive = currentQuestionIndex === index;

                const isAnswered = selectedAnswers[question.id] !== undefined;

                return (
                  <button
                    key={question.id}
                    type="button"
                    disabled={remainingSeconds === 0}
                    aria-label={`Go to question ${index + 1}`}
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => handleNavigateQuestion(index)}
                    className={`flex aspect-square items-center justify-center rounded-lg border text-sm font-semibold transition-all duration-150 ${
                      isActive
                        ? "border-ink bg-ink text-white"
                        : isAnswered
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400"
                          : "border-line bg-paper text-text-ink-2 hover:border-accent hover:bg-accent-soft"
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            {/* Navigator Legend */}

            <div className="mt-5 space-y-2 border-t border-line pt-4">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-sm bg-ink" />
                <span className="text-xs text-text-ink-3">
                  Current question
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="size-3 rounded-sm border border-emerald-200 bg-emerald-50" />
                <span className="text-xs text-text-ink-3">Answered</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="size-3 rounded-sm border border-line bg-paper" />
                <span className="text-xs text-text-ink-3">Unanswered</span>
              </div>
            </div>

            {/* Answer Summary */}

            <div className="mt-5 flex items-center justify-between rounded-lg bg-paper p-3">
              <span className="text-sm text-text-ink-2">Answered</span>

              <span className="text-sm font-bold tabular-nums text-ink">
                {answeredCount}/{totalQuestions}
              </span>
            </div>

            {/* Submit Assessment Button */}

            <button
              type="button"
              disabled={isSubmitted || submitAssessmentMutation.isPending}
              onClick={() => setShowSubmitDialog(true)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-bold text-accent-ink transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit Assessment
            </button>
          </aside>
        </div>
      </main>

      {/* ======================================
          EXIT CONFIRMATION DIALOG
      ====================================== */}

      {showExitDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-dialog-title"
            className="w-full max-w-md rounded-2xl bg-sheet p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="exit-dialog-title"
                  className="text-lg font-bold text-ink"
                >
                  Leave Assessment?
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-text-ink-3">
                  Your progress has been saved. You can return and continue this
                  assessment before the time expires.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowExitDialog(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1 text-text-ink-3 hover:bg-paper"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowExitDialog(false)}
                className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-text-ink-2 hover:bg-paper"
              >
                Continue Assessment
              </button>

              <button
                type="button"
                onClick={handleConfirmExit}
                className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-2"
              >
                Exit Assessment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================
          SUBMIT CONFIRMATION DIALOG
      ====================================== */}

      {showSubmitDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-dialog-title"
            className="w-full max-w-md rounded-2xl bg-sheet p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="submit-dialog-title"
                  className="text-lg font-bold text-ink"
                >
                  Submit Assessment?
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-text-ink-3">
                  Are you sure you want to submit your assessment? You won't be
                  able to change your answers after submission.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowSubmitDialog(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1 text-text-ink-3 hover:bg-paper"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowSubmitDialog(false)}
                className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-text-ink-2 hover:bg-paper"
              >
                Continue Assessment
              </button>

              <button
                type="button"
                disabled={submitAssessmentMutation.isPending}
                onClick={handleConfirmSubmit}
                className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitAssessmentMutation.isPending
                  ? "Submitting..."
                  : "Submit Now"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
