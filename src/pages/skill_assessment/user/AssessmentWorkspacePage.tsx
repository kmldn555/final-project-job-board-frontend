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

type AssessmentOption = {
  id: number;
  optionText: string;
};

type AssessmentQuestion = {
  id: number;
  questionText: string;
  options: AssessmentOption[];
};

type SaveStatus = "saving" | "saved" | "failed";

type SelectedAnswers = Record<number, number>;

// ============================================
// MOCK DATA
// ============================================

const MOCK_ASSESSMENT = {
  title: "Frontend Development Assessment",
  skillName: "Frontend Development",
};

const MOCK_QUESTIONS: AssessmentQuestion[] = Array.from(
  { length: 25 },
  (_, index) => ({
    id: index + 1,
    questionText:
      index === 0
        ? "Which of the following best describes the primary purpose of React?"
        : `Sample question ${index + 1}: Which of the following statements is correct?`,
    options: [
      {
        id: index * 3 + 1,
        optionText:
          index === 0
            ? "A JavaScript library for building user interfaces"
            : "Option A - Sample answer",
      },
      {
        id: index * 3 + 2,
        optionText:
          index === 0
            ? "A database management system"
            : "Option B - Sample answer",
      },
      {
        id: index * 3 + 3,
        optionText:
          index === 0
            ? "A backend programming language"
            : "Option C - Sample answer",
      },
    ],
  }),
);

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
  const { assessmentId = "1" } = useParams();

  // ------------------------------------------
  // QUESTION STATE
  // ------------------------------------------

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const [selectedAnswers, setSelectedAnswers] = useState<SelectedAnswers>({});

  // ------------------------------------------
  // SAVE STATE
  // ------------------------------------------

  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ------------------------------------------
  // TIMER STATE
  // ------------------------------------------

  // Mock: 30 minutes from page initialization.
  // Production: use AssessmentAttempt.expiresAt from backend.

  const [expiresAt] = useState(() => Date.now() + 30 * 60 * 1000);

  const [currentTime, setCurrentTime] = useState(Date.now());

  const [isSubmitted, setIsSubmitted] = useState(false);

  const remainingSeconds = Math.max(
    0,
    Math.ceil((expiresAt - currentTime) / 1000),
  );

  // ------------------------------------------
  // DIALOG STATE
  // ------------------------------------------

  const [showExitDialog, setShowExitDialog] = useState(false);

  const [showSubmitDialog, setShowSubmitDialog] = useState(false);

  // ------------------------------------------
  // CURRENT QUESTION
  // ------------------------------------------

  const currentQuestion = MOCK_QUESTIONS[currentQuestionIndex];

  const totalQuestions = MOCK_QUESTIONS.length;

  const answeredCount = Object.keys(selectedAnswers).length;

  const isFirstQuestion = currentQuestionIndex === 0;

  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  // ------------------------------------------
  // ROUTES
  // ------------------------------------------

  const assessmentDetailPath = `/user/skill-assessment/${assessmentId}`;

  const assessmentResultPath = `/user/skill-assessment/${assessmentId}/result`;

  // ============================================
  // TIMER EFFECT
  // ============================================

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // ============================================
  // AUTOMATIC SUBMISSION
  // ============================================

  useEffect(() => {
    if (remainingSeconds === 0 && !isSubmitted) {
      setIsSubmitted(true);
      navigate(assessmentResultPath, { replace: true });
    }
  }, [remainingSeconds, isSubmitted, navigate, assessmentResultPath]);

  // ============================================
  // SAVE TIMEOUT CLEANUP
  // ============================================

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // ============================================
  // ANSWER HANDLERS
  // ============================================

  const handleSelectAnswer = (questionId: number, optionId: number) => {
    if (isSubmitted || remainingSeconds === 0) return;

    setSelectedAnswers((previous) => ({
      ...previous,
      [questionId]: optionId,
    }));

    // Mock Auto Save
    setSaveStatus("saving");

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      setSaveStatus("saved");
    }, 500);
  };

  const handleRetrySave = () => {
    setSaveStatus("saving");

    saveTimeoutRef.current = setTimeout(() => {
      setSaveStatus("saved");
    }, 500);
  };

  // ============================================
  // QUESTION NAVIGATION
  // ============================================

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((previous) => previous - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((previous) => previous + 1);
    }
  };

  const handleNavigateQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  // ============================================
  // SUBMIT HANDLER
  // ============================================

  const handleConfirmSubmit = () => {
    if (isSubmitted || remainingSeconds === 0) return;

    setIsSubmitted(true);
    setShowSubmitDialog(false);

    navigate(assessmentResultPath, { replace: true });
  };

  // ============================================
  // EXIT HANDLER
  // ============================================

  const handleConfirmExit = () => {
    setShowExitDialog(false);

    navigate(assessmentDetailPath, { replace: true });
  };

  // ============================================
  // SAVE INDICATOR
  // ============================================

  const renderSaveStatus = () => {
    if (saveStatus === "saving") {
      return (
        <div className="flex items-center gap-1.5 text-xs text-text-[#526a85]">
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

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      {/* ======================================
          HEADER
      ====================================== */}

      <header className="border-b border-[#dbe4ee] bg-[#ffffff]">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            {/* Exit Button */}

            <button
              type="button"
              onClick={() => setShowExitDialog(true)}
              className="inline-flex items-center gap-2 text-sm font-medium text-text-[#1b3a5c] transition-colors hover:text-[#0b1f3a]"
            >
              <ArrowLeft size={18} />
              Exit
            </button>
          </div>
          {/* Assessment Information */}

          <div className=" flex items-center justify-between gap-2 mt-5">
            <div>
              <h1 className="text-xl font-bold text-[#0b1f3a] sm:text-2xl">
                {MOCK_ASSESSMENT.title}
              </h1>
              <p className=" mt-1 text-sm text-text-[#526a85]">
                {MOCK_ASSESSMENT.skillName}
              </p>
            </div>
            {/* Timer */}
            <div className="flex items-center gap-2 rounded-lg border border-[#dbe4ee] bg-[#f4f7fb] px-3 py-2">
              <Clock3 size={17} className="text-text-[#1b3a5c]" />

              <span className="text-sm font-semibold tabular-nums text-[#0b1f3a]">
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

          <section className="min-w-0 rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-5 shadow-card sm:p-7">
            {/* Question Header */}

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0b1f3a]">
                  Question {currentQuestionIndex + 1} of {totalQuestions}
                </p>
              </div>

              <span className="rounded-md bg-[#fff5d6] px-2.5 py-1 text-xs font-semibold text-[#8a5a00]">
                4 Points
              </span>
            </div>

            {/* Question Content */}

            <div className="mt-7">
              <h2 className="text-base font-semibold leading-relaxed text-[#0b1f3a] sm:text-lg">
                {currentQuestion.questionText}
              </h2>

              {/* Answer Options */}

              <div className="mt-6 space-y-3">
                {currentQuestion.options.map((option, index) => {
                  const isSelected =
                    selectedAnswers[currentQuestion.id] === option.id;

                  const optionLabel = ["A", "B", "C"][index];

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={isSubmitted}
                      aria-pressed={isSelected}
                      onClick={() =>
                        handleSelectAnswer(currentQuestion.id, option.id)
                      }
                      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-all duration-200 ${
                        isSelected
                          ? "border-accent bg-[#fff5d6]"
                          : "border-[#dbe4ee] bg-[#ffffff] hover:border-accent/60 hover:bg-[#f4f7fb]"
                      }`}
                    >
                      {/* Radio Indicator */}

                      <span
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-ink bg-ink"
                            : "border-slate-300 bg-[#ffffff]"
                        }`}
                      >
                        {isSelected && (
                          <span className="size-2 rounded-full bg-white" />
                        )}
                      </span>

                      {/* Option Label */}

                      <span className="min-w-0 flex-1">
                        <span className="mr-2 font-semibold text-text-[#1b3a5c]">
                          {optionLabel}.
                        </span>

                        <span className="text-sm leading-relaxed text-text-[#1b3a5c]">
                          {option.optionText}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Save Status */}

            <div className="mt-6 flex min-h-5 items-center justify-end">
              {renderSaveStatus()}
            </div>

            {/* Question Navigation Buttons */}

            <div className="mt-5 flex items-center justify-between border-t border-[#dbe4ee] pt-5">
              <button
                type="button"
                disabled={isFirstQuestion}
                onClick={handlePrevious}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4ee] px-4 py-2.5 text-sm font-medium text-text-[#1b3a5c] transition-colors hover:bg-[#f4f7fb] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                type="button"
                disabled={isLastQuestion}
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

          <aside className="min-w-0 rounded-2xl border border-[#dbe4ee] bg-[#ffffff] p-5 shadow-card">
            {/* Navigator Header */}

            <div>
              <h2 className="font-semibold text-[#0b1f3a]">Question Navigator</h2>

              <p className="mt-1 text-xs text-text-[#526a85]">
                Select a question to navigate
              </p>
            </div>

            {/* Navigator Grid */}

            <div className="mt-5 grid grid-cols-5 gap-2">
              {MOCK_QUESTIONS.map((question, index) => {
                const isActive = currentQuestionIndex === index;

                const isAnswered = selectedAnswers[question.id] !== undefined;

                return (
                  <button
                    key={question.id}
                    type="button"
                    aria-label={`Go to question ${index + 1}`}
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => handleNavigateQuestion(index)}
                    className={`flex aspect-square items-center justify-center rounded-lg border text-sm font-semibold transition-all duration-150 ${
                      isActive
                        ? "border-ink bg-ink text-white"
                        : isAnswered
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400"
                          : "border-[#dbe4ee] bg-[#f4f7fb] text-text-[#1b3a5c] hover:border-accent hover:bg-[#fff5d6]"
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            {/* Navigator Legend */}

            <div className="mt-5 space-y-2 border-t border-[#dbe4ee] pt-4">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-sm bg-ink" />
                <span className="text-xs text-text-[#526a85]">
                  Current question
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="size-3 rounded-sm border border-emerald-200 bg-emerald-50" />
                <span className="text-xs text-text-[#526a85]">Answered</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="size-3 rounded-sm border border-[#dbe4ee] bg-[#f4f7fb]" />
                <span className="text-xs text-text-[#526a85]">Unanswered</span>
              </div>
            </div>

            {/* Answer Summary */}

            <div className="mt-5 flex items-center justify-between rounded-lg bg-[#f4f7fb] p-3">
              <span className="text-sm text-text-[#1b3a5c]">Answered</span>

              <span className="text-sm font-bold tabular-nums text-[#0b1f3a]">
                {answeredCount}/{totalQuestions}
              </span>
            </div>

            {/* Submit Button */}

            <button
              type="button"
              onClick={() => setShowSubmitDialog(true)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#f5b301] px-4 py-3 text-sm font-bold text-[#8a5a00] transition-colors hover:bg-[#f5b301]/90"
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
            className="w-full max-w-md rounded-2xl bg-[#ffffff] p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="exit-dialog-title"
                  className="text-lg font-bold text-[#0b1f3a]"
                >
                  Leave Assessment?
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-text-[#526a85]">
                  Your progress has been saved. You can return and continue this
                  assessment before the time expires.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowExitDialog(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1 text-text-[#526a85] hover:bg-[#f4f7fb]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowExitDialog(false)}
                className="rounded-lg border border-[#dbe4ee] px-4 py-2.5 text-sm font-semibold text-text-[#1b3a5c] hover:bg-[#f4f7fb]"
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
            className="w-full max-w-md rounded-2xl bg-[#ffffff] p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="submit-dialog-title"
                  className="text-lg font-bold text-[#0b1f3a]"
                >
                  Submit Assessment?
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-text-[#526a85]">
                  Are you sure you want to submit your assessment? You won't be
                  able to change your answers after submission.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowSubmitDialog(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1 text-text-[#526a85] hover:bg-[#f4f7fb]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowSubmitDialog(false)}
                className="rounded-lg border border-[#dbe4ee] px-4 py-2.5 text-sm font-semibold text-text-[#1b3a5c] hover:bg-[#f4f7fb]"
              >
                Continue Assessment
              </button>

              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-2"
              >
                Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
