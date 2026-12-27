// [FE] src/pages/ApplicantPreTestPage.tsx
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { AxiosError } from "axios";
import { CheckCircle2, ClipboardCheck, Send } from "lucide-react";
import EmailVerificationRequired from "@/components/auth/EmailVerificationRequired";
import { useApplicantPreTestQuery, useSubmitPreTestMutation } from "@/hooks/usePreTest";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { ConfirmActionModal } from "@/components/modals/ConfirmActionModal";
import type { PreTestSubmitResult } from "@/types/preTest.types";
import { useConfirmStore } from "@/components/stores/useConfirmStore";
import { useAuthStore } from "@/stores/authStore";

export const ApplicantPreTestPage = () => {
  const { jobId = "" } = useParams();
  const navigate = useNavigate();
  const openConfirm = useConfirmStore((s) => s.openConfirm);
  useDocumentTitle("Pre-Selection Test | HireHub");

  const isEmailVerified = useAuthStore(
    (state) => state.user?.isEmailVerified ?? false,
  );
  const { data, isLoading, isError, error } = useApplicantPreTestQuery(jobId);
  const submitMutation = useSubmitPreTestMutation(jobId);
  const loadErrorMessage = (error as AxiosError<{ message?: string }> | null)
    ?.response?.data?.message;

  const [selectedMap, setSelectedMap] = useState<Record<string, string>>({});
  const [result, setResult] = useState<PreTestSubmitResult | null>(null);

  const answeredCount = Object.keys(selectedMap).length;

  const handleRequestSubmit = () => {
    if (!data || answeredCount < 25) return;
    const payload = data.questions.map((q) => ({
      questionId: q.id,
      selectedOptionId: selectedMap[q.id],
    }));
    openConfirm({
      title: "Submit 25 Pre-Selection Answers?",
      description: "Your answers will be graded automatically. You cannot edit them after submission.",
      confirmLabel: "Yes, Submit Test",
      onConfirm: async () => {
        const res = await submitMutation.mutateAsync(payload);
        setResult(res);
      },
    });
  };

  if (!isEmailVerified) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <EmailVerificationRequired
          title="Verifikasi email untuk mengerjakan pre-selection test"
          description="Pre-selection test merupakan bagian dari proses lamaran dan hanya dapat diakses setelah email kamu terverifikasi. Buka halaman profil untuk mengirim ulang link verifikasi."
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-10 text-center text-sm text-ink-3">
        Loading test questions...
      </div>
    );
  }
  if (isError || !data) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <p className="text-sm font-semibold text-rose-600">
          {loadErrorMessage ||
            "Active 25-question pre-selection test not found for this job."}
        </p>
        <p className="mt-2 text-xs text-ink-3">
          Pre-selection test hanya dapat diakses setelah kamu mengirim lamaran
          untuk lowongan ini dan belum menyelesaikan tesnya.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <Link
            to="/applications"
            className="rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Lihat Lamaran Saya
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl border border-line bg-sheet px-4 py-2 text-xs font-semibold text-ink cursor-pointer"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-8 px-4 text-ink">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-ink to-ink-2 p-6 text-white shadow-[var(--shadow-card)]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent">
            <ClipboardCheck className="h-3.5 w-3.5" /> Pre-Selection Test
          </span>
          <h1 className="mt-2 text-2xl font-extrabold">{data.jobPosting.jobTitle}</h1>
          <p className="mt-1 text-xs text-white/80">
            Answer all 25 multiple-choice questions before continuing your application. ({answeredCount} / 25 Answered)
          </p>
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
            <p className="mt-3 text-xs leading-relaxed text-ink-3">
              Jawabanmu sudah tersimpan dan lamaranmu telah diteruskan ke
              perusahaan untuk ditinjau. Perusahaan dapat melihat skor
              pre-selection test ini.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <button type="button" onClick={() => navigate(`/applications/${result.applicationId}`)} className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-ink-2 cursor-pointer">
                Lihat Lamaran Saya
              </button>
              <button type="button" onClick={() => navigate(`/jobs/${jobId}`)} className="rounded-xl border border-line bg-sheet px-5 py-2.5 text-sm font-semibold text-ink hover:bg-paper cursor-pointer">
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
              <span className="text-xs font-bold text-ink">{answeredCount} / 25 Answered</span>
              <button
                type="button"
                disabled={answeredCount < 25 || submitMutation.isPending}
                onClick={handleRequestSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-ink hover:brightness-95 cursor-pointer disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" /> Submit 25 Answers
              </button>
            </div>
          </>
        )}
      </div>
      <ConfirmActionModal />
    </div>
  );
};