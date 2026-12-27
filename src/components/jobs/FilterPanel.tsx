import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import {
  EMPLOYMENT_TYPES,
  POSTED_WITHIN_OPTIONS,
  WORK_MODES,
  type JobListingFilters,
} from "../../lib/jobListing";
import { RADIUS_OPTIONS } from "../../lib/geo";
import type { JobCategory } from "../../types/landing";

interface FilterPanelProps {
  filters: JobListingFilters;
  categories: JobCategory[];
  activeFilterCount: number;
  onChange: (patch: Partial<JobListingFilters>) => void;
  onClear: () => void;
  locationControl: ReactNode;
  companyControl: ReactNode;
  locationMode: "nearby" | "city" | null;
}

const labelClass =
  "block text-xs font-semibold tracking-wide text-ink-2 uppercase";

const selectClass =
  "mt-2 w-full cursor-pointer rounded-xl border border-line bg-sheet px-3 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30";

export default function FilterPanel({
  filters,
  categories,
  activeFilterCount,
  onChange,
  onClear,
  locationControl,
  companyControl,
  locationMode,
}: FilterPanelProps) {
  return (
    <div className="rounded-2xl border border-line bg-sheet p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-ink">Filters</h2>
        {activeFilterCount > 0 && (
          <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-ink">
            {activeFilterCount} active
          </span>
        )}
      </div>

      <div className="mt-5 space-y-4">
        <label className={labelClass}>
          Category
          <select
            value={filters.categoryId}
            onChange={(event) => onChange({ categoryId: event.target.value })}
            className={selectClass}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <div>{companyControl}</div>

        <div>{locationControl}</div>

        {locationMode === "nearby" && (
          <label className={labelClass}>
            Radius
            <select
              value={filters.radiusKm}
              onChange={(event) =>
                onChange({ radiusKm: Number(event.target.value) })
              }
              className={selectClass}
            >
              {RADIUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className={labelClass}>
          Employment type
          <select
            value={filters.employmentType}
            onChange={(event) =>
              onChange({
                employmentType: event.target
                  .value as JobListingFilters["employmentType"],
              })
            }
            className={selectClass}
          >
            <option value="">All types</option>
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          Work mode
          <select
            value={filters.workMode}
            onChange={(event) =>
              onChange({
                workMode: event.target.value as JobListingFilters["workMode"],
              })
            }
            className={selectClass}
          >
            <option value="">All modes</option>
            {WORK_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          Date posted
          <select
            value={filters.postedWithin}
            onChange={(event) => {
              const postedWithin = event.target
                .value as JobListingFilters["postedWithin"];

              onChange({
                postedWithin,
                ...(postedWithin === "custom"
                  ? {}
                  : { postedFrom: "", postedTo: "" }),
              });
            }}
            className={selectClass}
          >
            {POSTED_WITHIN_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {filters.postedWithin === "custom" && (
          <fieldset className="rounded-xl border border-line bg-paper/60 p-3">
            <legend className="px-1 text-xs font-semibold tracking-wide text-ink-2 uppercase">
              Date range
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-ink-2">
                From
                <input
                  type="date"
                  value={filters.postedFrom}
                  max={filters.postedTo || undefined}
                  onChange={(event) =>
                    onChange({ postedFrom: event.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-line bg-sheet px-2.5 py-2 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
              </label>
              <label className="block text-xs font-medium text-ink-2">
                To
                <input
                  type="date"
                  value={filters.postedTo}
                  min={filters.postedFrom || undefined}
                  onChange={(event) =>
                    onChange({ postedTo: event.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-line bg-sheet px-2.5 py-2 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
              </label>
            </div>
            <p className="mt-2 text-xs text-ink-3">
              Leave one side empty if you only want to limit one end.
            </p>
          </fieldset>
        )}

        <button
          type="button"
          onClick={onClear}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink transition hover:border-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Clear all filters
        </button>
      </div>
    </div>
  );
}
