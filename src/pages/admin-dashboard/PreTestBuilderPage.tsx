// [FE] src/pages/PreTestBuilderPage.tsx
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Eye, Save, Sparkles } from "lucide-react";
import {
  createEmpty25Questions,
  createSample25Questions,
  isQuestionComplete,
  type PreTestQuestionDraft,
} from "@/types/preTest.types";
import { useAdminPreTestQuery, useSavePreTestMutation } from "@/hooks/usePreTest";
import { QuestionStepCard } from "@/components/tables/QuestionStepCard";
import { useConfirmStore } from "@/components/stores/useConfirmStore";

export const PreTestBuilderPage = () => {
  const { jobId = "" } = useParams();
  const navigate = useNavigate();
  const openConfirm = useConfirmStore((s) => s.openConfirm);

  const { data, isLoading } = useAdminPreTestQuery(jobId);
  const savePreTest = useSavePreTestMutation(jobId);

  const [passingScore, setPassingScore] = useState(70);
  const [questions, setQuestions] = useState<PreTestQuestionDraft[]>(createEmpty25Questions);
  const [activeIdx, setActiveIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!data?.test) return;
    setPassingScore(data.test.passingScore);
    if (data.test.questions.length === 25) setQuestions(data.test.questions);
  }, [data]);

  const handleUpdateQuestion = (idx: number, updated: PreTestQuestionDraft) =>
    setQuestions((prev) => prev.map((item, i) => (i === idx ? updated : item)));

  const handleSaveRequest = () => {
    const firstIncomplete = questions.findIndex((q) => !isQuestionComplete(q));
    if (firstIncomplete !== -1) {
      setActiveIdx(firstIncomplete);
      return setFeedback(`Question #${firstIncomplete + 1} is incomplete. All 25 questions must be filled.`);
    }
    setFeedback(null);
    openConfirm({
      title: "Save 25 Pre-Selection Questions?",
      description: `This will save all 25 questions with a passing score of ${passingScore} for "${data?.job.jobTitle}".`,
      confirmLabel: "Yes, Save 25 Questions",
      onConfirm: async () => {
        await savePreTest.mutateAsync({ passingScore, questions });
        setFeedback("All 25 pre-selection questions saved successfully.");
      },
    });
  };

  if (isLoading) return <div className="p-8 text-sm text-ink-3">Loading pre-selection test builder...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-sheet p-5 shadow-[var(--shadow-card)]">
        <div>
          <button
            type="button"
            onClick={() => navigate("/admin/jobs")}
            className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-ink-3 hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Job Postings
          </button>
          <h1 className="text-xl font-extrabold text-ink">Pre-Selection Test Builder</h1>
          <p className="text-xs text-ink-3">
            {data?.job.jobTitle} &middot; {data?.job.category} &middot; {data?.job.city}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink">
            <span>Passing Score:</span>
            <input
              type="number"
              min={1}
              max={100}
              value={passingScore}
              onChange={(e) => setPassingScore(Number(e.target.value))}
              className="w-14 rounded-lg border border-line bg-sheet px-2 py-0.5 text-center font-bold"
            />
          </label>
          {/* <button
            type="button"
            onClick={() => setQuestions(createSample25Questions())}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-sheet px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent-ink" /> Auto-Fill 25 Samples
          </button>
          <button
            type="button"
            onClick={() => navigate(`/jobs/${jobId}/pre-test`)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-sheet px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" /> Preview as Applicant
          </button> */}
          <button
            type="button"
            onClick={handleSaveRequest}
            disabled={savePreTest.isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5 text-accent" /> Save 25 Questions
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-line bg-accent-soft px-4 py-3 text-xs font-semibold text-accent-ink">
          {feedback}
        </div>
      )}

      <QuestionStepCard
        questions={questions}
        activeIdx={activeIdx}
        onSelectIndex={setActiveIdx}
        onUpdateQuestion={handleUpdateQuestion}
      />
    </div>
  );
};