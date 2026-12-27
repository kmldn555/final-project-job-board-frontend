import { RotateCcw } from "lucide-react";
import {
  COMPANY_SORT_OPTIONS,
  type PublicCompanySort,
} from "@/types/publicCompany";

interface CompanyFiltersProps {
  search: string;
  city: string;
  sort: PublicCompanySort;
  activeFilterCount: number;
  onSearchChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onSortChange: (value: PublicCompanySort) => void;
  onClear: () => void;
}

const labelClass =
  "block text-xs font-semibold tracking-wide text-ink-2 uppercase";

const inputClass =
  "mt-2 w-full rounded-xl border border-line bg-sheet px-3 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30";

export default function CompanyFilters({
  search,
  city,
  sort,
  activeFilterCount,
  onSearchChange,
  onCityChange,
  onSortChange,
  onClear,
}: CompanyFiltersProps) {
  return (
    <div className="rounded-2xl border border-line bg-sheet p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-ink">Filter perusahaan</h2>
        {activeFilterCount > 0 && (
          <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-ink">
            {activeFilterCount} aktif
          </span>
        )}
      </div>

      <div className="mt-5 space-y-4">
        <label className={labelClass}>
          Nama atau industri
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari perusahaan"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Kota
          <input
            type="text"
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
            placeholder="Contoh: Bandung"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Urutkan
          <select
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value as PublicCompanySort)
            }
            className={`${inputClass} cursor-pointer`}
          >
            {COMPANY_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onClear}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink transition hover:border-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset filter
        </button>
      </div>
    </div>
  );
}
