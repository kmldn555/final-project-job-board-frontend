// [FE] src/pages/PreTestBuilderPage.tsx
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Clock, Eye, FileEdit, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createEmptyQuestion,
  isQuestionComplete,
  type PreTestQuestionDraft,
} from "@/types/preTest.types";
import {
  useAdminPreTestQuery,
  useDeletePreTestMutation,
  useSavePreTestMutation,
} from "@/hooks/usePreTest";
import { QuestionStepCard } from "@/components/tables/QuestionStepCard";
import { useConfirmStore } from "@/components/stores/useConfirmStore";

const getStorageKey = (jobId: string) => `pretest-admin-draft-${jobId}`;

export const PreTestBuilderPage = () => {
  const { jobId = "" } = useParams();
  const navigate = useNavigate();
  const openConfirm = useConfirmStore((s) => s.openConfirm);

  const { data, isLoading } = useAdminPreTestQuery(jobId);
  const savePreTest = useSavePreTestMutation(jobId);
  const deletePreTest = useDeletePreTestMutation(jobId);

  const [passingScore, setPassingScore] = useState(70);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [questions, setQuestions] = useState<PreTestQuestionDraft[]>([createEmptyQuestion()]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  // 1. Hydrate from localStorage first (survives page refresh), fallback to DB
  useEffect(() => {
    if (isLoading || hydrated) return;
    const savedLocal = localStorage.getItem(getStorageKey(jobId));
    if (savedLocal) {
      try {
        const parsed = JSON.parse(savedLocal);
        setPassingScore(parsed.passingScore ?? 70);
        setDurationMinutes(parsed.durationMinutes ?? 30);
        if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          setQuestions(parsed.questions);
        }
        setActiveIdx(parsed.activeIdx ?? 0);
        setHydrated(true);
        return;
      } catch {
        localStorage.removeItem(getStorageKey(jobId));
      }
    }
    if (data?.test) {
      setPassingScore(data.test.passingScore);
      setDurationMinutes(data.test.durationMinutes ?? 30);
      if (data.test.questions.length > 0) setQuestions(data.test.questions);
    }
    setHydrated(true);
  }, [data, isLoading, hydrated, jobId]);

  // 2. Auto-persist changes to localStorage so refresh never resets work
  useEffect(() => {
    if (!hydrated || !jobId) return;
    localStorage.setItem(
      getStorageKey(jobId),
      JSON.stringify({ passingScore, durationMinutes, questions, activeIdx })
    );
  }, [passingScore, durationMinutes, questions, activeIdx, hydrated, jobId]);

  const handleUpdateQuestion = (idx: number, updated: PreTestQuestionDraft) =>
    setQuestions((prev) => prev.map((item, i) => (i === idx ? updated : item)));

  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
    setActiveIdx(questions.length);
  };

  const handleRemoveQuestion = (idx: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
    setActiveIdx((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
  };

  const handleSave = async (isPublished: boolean) => {
    if (isPublished) {
      const firstIncomplete = questions.findIndex((q) => !isQuestionComplete(q));
      if (firstIncomplete !== -1) {
        setActiveIdx(firstIncomplete);
        toast.error(`Question #${firstIncomplete + 1} is incomplete. Finish it or save as draft.`);
        return;
      }
    }
    openConfirm({
      title: isPublished ? "Publish Pre-Selection Test?" : "Save Test as Draft?",
      description: isPublished
        ? `Publish ${questions.length} question(s) (${durationMinutes} min timer, passing score ${passingScore}) for "${data?.job.jobTitle}"?`
        : "Save your current progress as a draft. Applicants will not see it until published.",
      confirmLabel: isPublished ? "Yes, Publish Test" : "Yes, Save Draft",
      onConfirm: async () => {
        await savePreTest.mutateAsync({ passingScore, durationMinutes, isPublished, questions });
        localStorage.removeItem(getStorageKey(jobId));
      },
    });
  };

  const handleDelete = () =>
    openConfirm({
      title: "Delete Pre-Selection Test?",
      description: "This will soft-delete the test and disable it for applicants.",
      confirmLabel: "Yes, Delete Test",
      variant: "danger",
      onConfirm: async () => {
        await deletePreTest.mutateAsync();
        localStorage.removeItem(getStorageKey(jobId));
        navigate("/admin/jobs");
      },
    });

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
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-ink">Pre-Selection Test Builder</h1>
            {data?.test && (
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${data.test.isPublished ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700"}`}>
                {data.test.isPublished ? "Published" : "Draft"}
              </span>
            )}
          </div>
          <p className="text-xs text-ink-3">
            {data?.job.jobTitle} &middot; {data?.job.category} &middot; {data?.job.city}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink">
            <span>Pass:</span>
            <input
              type="number"
              min={1}
              max={100}
              value={passingScore}
              onChange={(e) => setPassingScore(Number(e.target.value) || 70)}
              className="w-12 rounded-lg border border-line bg-sheet px-1.5 py-0.5 text-center font-bold"
            />
          </label>
          <label className="flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink">
            <Clock className="h-3.5 w-3.5 text-ink-3" />
            <input
              type="number"
              min={1}
              max={300}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value) || 30)}
              className="w-14 rounded-lg border border-line bg-sheet px-1.5 py-0.5 text-center font-bold"
            />
            <span>min</span>
          </label>
          {data?.test?.isPublished && (
            <button
              type="button"
              onClick={() => navigate(`/jobs/${jobId}/pre-test`)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-sheet px-3 py-2 text-xs font-semibold text-ink hover:bg-paper cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </button>
          )}
          {data?.test && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
          <button
            type="button"
            disabled={savePreTest.isPending}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-sheet px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper cursor-pointer disabled:opacity-50"
          >
            <FileEdit className="h-3.5 w-3.5" /> Save as Draft
          </button>
          <button
            type="button"
            disabled={savePreTest.isPending}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5 text-accent" /> Publish Test
          </button>
        </div>
      </div>

      <QuestionStepCard
        questions={questions}
        activeIdx={activeIdx}
        onSelectIndex={setActiveIdx}
        onUpdateQuestion={handleUpdateQuestion}
        onAddQuestion={handleAddQuestion}
        onRemoveQuestion={handleRemoveQuestion}
      />
    </div>
  );
};