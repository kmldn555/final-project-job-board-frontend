import { useState, useEffect } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { JOB_CATEGORIES, type JobListParams } from "@/types/job.types";
interface JobFilterBarProps {
  params: JobListParams;
  totalPages: number;
  totalItems: number;
  onChangeParams: (next: Partial<JobListParams>) => void;
}

const INPUT_CLS =
  "w-full rounded-xl border border-line bg-sheet px-3.5 py-2 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none";
const BTN_OUTLINE =
  "inline-flex items-center gap-1 rounded-xl border border-line bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-paper cursor-pointer disabled:opacity-50";

export const JobFilterBar = ({
  params,
  totalPages,
  totalItems,
  onChangeParams,
}: JobFilterBarProps) => {
  const [searchInput, setSearchInput] = useState(params.search);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== params.search) onChangeParams({ search: searchInput, page: 1 });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, params.search, onChangeParams]);

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-sheet p-4 shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-ink-3" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari judul lowongan..."
            className={`${INPUT_CLS} pl-10`}
          />
        </div>

        <select
          value={params.category}
          onChange={(e) => onChangeParams({ category: e.target.value, page: 1 })}
          className={`${INPUT_CLS} cursor-pointer md:col-span-3`}
        >
          <option value="">Semua Kategori</option>
          {JOB_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.label}</option>
          ))}
        </select>

        <select
          value={`${params.sortBy}:${params.sortOrder}`}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split(":") as [
              JobListParams["sortBy"],
              JobListParams["sortOrder"],
            ];
            onChangeParams({ sortBy, sortOrder, page: 1 });
          }}
          className={`${INPUT_CLS} cursor-pointer md:col-span-4`}
        >
          <option value="createdAt:desc">Urutkan: Terbaru Dibuat</option>
          <option value="createdAt:asc">Urutkan: Terlama Dibuat</option>
          <option value="deadline:asc">Batas Waktu: Terdekat</option>
          <option value="deadline:desc">Batas Waktu: Terjauh</option>
          <option value="jobTitle:asc">Judul: A - Z</option>
          <option value="jobTitle:desc">Judul: Z - A</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-3">
        <span>
          Menampilkan halaman <strong className="text-ink">{params.page}</strong> dari{" "}
          <strong className="text-ink">{totalPages}</strong> ({totalItems} lowongan)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={params.page <= 1}
            onClick={() => onChangeParams({ page: params.page - 1 })}
            className={BTN_OUTLINE}
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Sebelumnya
          </button>
          <button
            type="button"
            disabled={params.page >= totalPages}
            onClick={() => onChangeParams({ page: params.page + 1 })}
            className={BTN_OUTLINE}
          >
            Berikutnya <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};