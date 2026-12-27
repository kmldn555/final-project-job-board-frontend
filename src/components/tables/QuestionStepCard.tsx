// [FE] src/components/tables/QuestionStepCard.tsx
import { CheckCircle2, ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { isQuestionComplete, type PreTestQuestionDraft } from "@/types/preTest.types";

interface QuestionStepCardProps {
  questions: PreTestQuestionDraft[];
  activeIdx: number;
  onSelectIndex: (idx: number) => void;
  onUpdateQuestion: (idx: number, updated: PreTestQuestionDraft) => void;
  onAddQuestion: () => void;
  onRemoveQuestion: (idx: number) => void;
}

const OPTION_LABELS = ["A", "B", "C", "D"] as const;
const INPUT_CLS =
  "w-full rounded-xl border border-line bg-sheet px-3.5 py-2 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none";

export const QuestionStepCard = ({
  questions,
  activeIdx,
  onSelectIndex,
  onUpdateQuestion,
  onAddQuestion,
  onRemoveQuestion,
}: QuestionStepCardProps) => {
  const active = questions[activeIdx];
  const completedCount = questions.filter(isQuestionComplete).length;

  const setOptionText = (optIdx: number, text: string) => {
    const nextOptions = active.options.map((o, i) => (i === optIdx ? { ...o, option: text } : o));
    onUpdateQuestion(activeIdx, { ...active, options: nextOptions });
  };

  const setCorrectOption = (optIdx: number) => {
    const nextOptions = active.options.map((o, i) => ({ ...o, isCorrect: i === optIdx }));
    onUpdateQuestion(activeIdx, { ...active, options: nextOptions });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-line bg-sheet p-5 shadow-[var(--shadow-card)] lg:col-span-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-ink">Questions ({questions.length})</h3>
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent-ink">
            {completedCount}/{questions.length} Complete
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {questions.map((q, idx) => {
            const done = isQuestionComplete(q);
            const isCurrent = idx === activeIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`flex h-9 items-center justify-center rounded-xl border text-xs font-bold transition cursor-pointer ${
                  isCurrent
                    ? "border-ink bg-ink text-white"
                    : done
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-line bg-paper text-ink-3 hover:border-ink"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onAddQuestion}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink/40 bg-paper px-3 py-2 text-xs font-semibold text-ink hover:border-ink cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Add Question
        </button>
      </div>

      {active && (
        <div className="space-y-4 rounded-2xl border border-line bg-sheet p-6 shadow-[var(--shadow-card)] lg:col-span-8">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="text-base font-bold text-ink">
              Question #{activeIdx + 1} of {questions.length}
            </h3>
            <div className="flex items-center gap-3">
              {isQuestionComplete(active) && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> Complete
                </span>
              )}
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveQuestion(activeIdx)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-3">
              Question Prompt
            </label>
            <textarea
              rows={3}
              value={active.questionText}
              onChange={(e) => onUpdateQuestion(activeIdx, { ...active, questionText: e.target.value })}
              placeholder="Write the multiple-choice question (min 5 characters)..."
              className={INPUT_CLS}
            />
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-3">
              Answer Options (Select 1 Correct Key)
            </label>
            {active.options.map((opt, optIdx) => (
              <div key={optIdx} className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCorrectOption(optIdx)}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold cursor-pointer ${
                    opt.isCorrect
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-line bg-paper text-ink-3 hover:border-ink"
                  }`}
                >
                  {OPTION_LABELS[optIdx] ?? optIdx + 1}
                </button>
                <input
                  value={opt.option}
                  onChange={(e) => setOptionText(optIdx, e.target.value)}
                  placeholder={`Option ${OPTION_LABELS[optIdx] ?? optIdx + 1}...`}
                  className={INPUT_CLS}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => onSelectIndex(activeIdx - 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-line bg-sheet px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper cursor-pointer disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <button
              type="button"
              disabled={activeIdx >= questions.length - 1}
              onClick={() => onSelectIndex(activeIdx + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-line bg-sheet px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper cursor-pointer disabled:opacity-50"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};