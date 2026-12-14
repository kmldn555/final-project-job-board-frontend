// [FE] src/components/filters/ApplicantFilterBar.tsx
import { useState, useEffect } from "react";
import { Search, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import {
  EDUCATION_OPTIONS,
  STATUS_LABELS,
  type ApplicantListParams,
  type ApplicationStatus,
} from "@/types/applicant.types";

interface ApplicantFilterBarProps {
  params: ApplicantListParams;
  totalPages: number;
  totalItems: number;
  onChangeParams: (next: Partial<ApplicantListParams>) => void;
  onReset: () => void;
}

const INPUT_CLS =
  "w-full rounded-xl border border-line bg-sheet px-3 py-2 text-xs text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none";
const BTN_OUTLINE =
  "inline-flex items-center gap-1 rounded-xl border border-line bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-paper cursor-pointer disabled:opacity-50";

export const ApplicantFilterBar = ({
  params,
  totalPages,
  totalItems,
  onChangeParams,
  onReset,
}: ApplicantFilterBarProps) => {
  const [nameInput, setNameInput] = useState(params.name);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (nameInput !== params.name) onChangeParams({ name: nameInput, page: 1 });
    }, 400);
    return () => clearTimeout(timer);
  }, [nameInput, params.name, onChangeParams]);

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-sheet p-4 shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-3">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-ink-3" />
          <input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Search applicant name..."
            className={`${INPUT_CLS} pl-9`}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 lg:col-span-2">
          <input
            type="number"
            min={15}
            max={80}
            value={params.minAge}
            onChange={(e) => onChangeParams({ minAge: e.target.value, page: 1 })}
            placeholder="Min Age"
            className={INPUT_CLS}
          />
          <input
            type="number"
            min={15}
            max={80}
            value={params.maxAge}
            onChange={(e) => onChangeParams({ maxAge: e.target.value, page: 1 })}
            placeholder="Max Age"
            className={INPUT_CLS}
          />
        </div>
        <input
          type="number"
          value={params.maxExpectedSalary}
          onChange={(e) => onChangeParams({ maxExpectedSalary: e.target.value, page: 1 })}
          placeholder="Max Expected Salary (IDR)"
          className={`${INPUT_CLS} lg:col-span-2`}
        />
        <select
          value={params.education}
          onChange={(e) => onChangeParams({ education: e.target.value, page: 1 })}
          className={`${INPUT_CLS} cursor-pointer lg:col-span-2`}
        >
          <option value="">All Education</option>
          {EDUCATION_OPTIONS.map((edu) => (
            <option key={edu} value={edu}>{edu}</option>
          ))}
        </select>
        <select
          value={params.status}
          onChange={(e) => onChangeParams({ status: e.target.value, page: 1 })}
          className={`${INPUT_CLS} cursor-pointer lg:col-span-2`}
        >
          <option value="">All Statuses</option>
          {(Object.keys(STATUS_LABELS) as ApplicationStatus[]).map((st) => (
            <option key={st} value={st}>{STATUS_LABELS[st]}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => { setNameInput(""); onReset(); }}
          className="inline-flex items-center justify-center gap-1 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink hover:bg-line/40 cursor-pointer lg:col-span-1"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-3">
        <span>
          Page <strong className="text-ink">{params.page}</strong> of{" "}
          <strong className="text-ink">{totalPages}</strong> ({totalItems} applicants)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={params.page <= 1}
            onClick={() => onChangeParams({ page: params.page - 1 })}
            className={BTN_OUTLINE}
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Previous
          </button>
          <button
            type="button"
            disabled={params.page >= totalPages}
            onClick={() => onChangeParams({ page: params.page + 1 })}
            className={BTN_OUTLINE}
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};