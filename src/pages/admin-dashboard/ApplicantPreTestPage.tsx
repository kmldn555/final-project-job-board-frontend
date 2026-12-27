// [FE] src/pages/ApplicantPreTestPage.tsx
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { CheckCircle2, ClipboardCheck, Clock, Send } from "lucide-react";
import { toast } from "sonner";
import { useApplicantPreTestQuery, useSubmitPreTestMutation } from "@/hooks/usePreTest";
import { ConfirmActionModal } from "@/components/modals/ConfirmActionModal";
import type { PreTestSubmitResult } from "@/types/preTest.types";
import { useConfirmStore } from "@/components/stores/useConfirmStore";

const getAttemptKey = (jobId: string) => `pretest-user-attempt-${jobId}`;

const formatTimer = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export const ApplicantPreTestPage = () => {
  const { jobId = "" } = useParams();
  const navigate = useNavigate();
  const openConfirm = useConfirmStore((s) => s.openConfirm);

  const { data, isLoading, isError } = useApplicantPreTestQuery(jobId);
  const submitMutation = useSubmitPreTestMutation(jobId);

  const [selectedMap, setSelectedMap] = useState<Record<string, string>>({});
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [result, setResult] = useState<PreTestSubmitResult | null>(null);
  const autoSubmittedRef = useRef(false);

  const totalQuestions = data?.questions.length ?? 0;
  const answeredCount = Object.keys(selectedMap).length;

  // 1. Restore answers & timer from localStorage (survives refresh)
  useEffect(() => {
    if (!data || !jobId) return;
    const raw = localStorage.getItem(getAttemptKey(jobId));
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setSelectedMap(parsed.selectedMap ?? {});
        setExpiresAt(parsed.expiresAt);
        return;
      } catch {
        localStorage.removeItem(getAttemptKey(jobId));
      }
    }
    const deadline = Date.now() + (data.durationMinutes || 30) * 60 * 1000;
    setExpiresAt(deadline);
    localStorage.setItem(getAttemptKey(jobId), JSON.stringify({ selectedMap: {}, expiresAt: deadline }));
  }, [data, jobId]);

  // 2. Persist selected answers on every click
  useEffect(() => {
    if (!expiresAt || !jobId || result) return;
    localStorage.setItem(getAttemptKey(jobId), JSON.stringify({ selectedMap, expiresAt }));
  }, [selectedMap, expiresAt, jobId, result]);

  const executeSubmit = useCallback(async () => {
    if (!data) return;
    const payload = Object.entries(selectedMap).map(([questionId, selectedOptionId]) => ({
      questionId,
      selectedOptionId,
    }));
    const res = await submitMutation.mutateAsync(payload);
    localStorage.removeItem(getAttemptKey(jobId));
    setResult(res);
  }, [data, selectedMap, submitMutation, jobId]);

  // 3. Countdown ticker + auto-submit when time reaches 00:00
  useEffect(() => {
    if (!expiresAt || result) return;
    const tick = () => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        toast.info("Time is up! Submitting your current answers automatically...");
        void executeSubmit();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt, result, executeSubmit]);

  const handleRequestSubmit = () =>
    openConfirm({
      title: `Submit ${answeredCount} of ${totalQuestions} Answers?`,
      description: "Your answers will be graded automatically. You cannot edit them after submission.",
      confirmLabel: "Yes, Submit Test",
      onConfirm: executeSubmit,
    });

  if (isLoading) return <div className="p-10 text-center text-sm text-ink-3">Loading test questions...</div>;
  if (isError || !data) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <p className="text-sm font-semibold text-rose-600">Active pre-selection test not found for this job.</p>
        <button type="button" onClick={() => navigate(-1)} className="mt-4 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white cursor-pointer">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-8 px-4 text-ink">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-ink to-ink-2 p-6 text-white shadow-[var(--shadow-card)]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent">
              <ClipboardCheck className="h-3.5 w-3.5" /> Pre-Selection Test
            </span>
            <h1 className="mt-2 text-2xl font-extrabold">{data.jobPosting.jobTitle}</h1>
            <p className="mt-1 text-xs text-white/80">
              {answeredCount} / {totalQuestions} Answered &middot; Passing Score: {data.passingScore}
            </p>
          </div>
          {!result && secondsLeft !== null && (
            <div className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold ${secondsLeft <= 60 ? "bg-rose-600 text-white" : "bg-white/10 text-accent"}`}>
              <Clock className="h-4 w-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
          )}
        </div>

        {result ? (
          <div className="rounded-2xl border border-line bg-sheet p-8 text-center shadow-[var(--shadow-card)]">
            <CheckCircle2 className={`mx-auto h-12 w-12 ${result.passed ? "text-emerald-600" : "text-rose-600"}`} />
            <h2 className="mt-3 text-2xl font-extrabold text-ink">Your Score: {result.score} / 100</h2>
            <p className="mt-1 text-sm text-ink-3">
              Correct Answers: {result.correctCount} / {result.totalQuestions} (Passing Score: {result.passingScore})
            </p>
            <span className={`mt-4 inline-block rounded-full px-4 py-1 text-xs font-bold ${result.passed ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
              {result.passed ? "PASSED" : "DID NOT PASS"}
            </span>
            <div className="mt-6">
              <button type="button" onClick={() => navigate(`/jobs/${jobId}`)} className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-ink-2 cursor-pointer">
                Return to Job Detail
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {data.questions.map((q, idx) => (
                <div key={q.id} className="rounded-2xl border border-line bg-sheet p-5 shadow-[var(--shadow-card)]">
                  <p className="text-sm font-bold text-ink">
                    {idx + 1}. {q.questionText}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2">
                    {q.options.map((opt) => {
                      const picked = selectedMap[q.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedMap((prev) => ({ ...prev, [q.id]: opt.id }))}
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition cursor-pointer ${
                            picked ? "border-ink bg-ink text-white" : "border-line bg-paper text-ink hover:border-ink"
                          }`}
                        >
                          {opt.option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="sticky bottom-4 flex items-center justify-between rounded-2xl border border-line bg-sheet p-4 shadow-lg">
              <span className="text-xs font-bold text-ink">
                {answeredCount} / {totalQuestions} Answered
              </span>
              <button
                type="button"
                disabled={submitMutation.isPending}
                onClick={handleRequestSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-ink hover:brightness-95 cursor-pointer disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" /> Submit Answers
              </button>
            </div>
          </>
        )}
      </div>
      <ConfirmActionModal />
    </div>
  );
};