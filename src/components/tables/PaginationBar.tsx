// [FE] src/components/tables/PaginationBar.tsx
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationBarProps {
  page: number;
  totalPages: number;
  totalItems: number;
  itemLabel?: string;
  onPageChange: (nextPage: number) => void;
}

export const PaginationBar = ({
  page,
  totalPages,
  totalItems,
  itemLabel = "items",
  onPageChange,
}: PaginationBarProps) => (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-sheet px-4 py-3 text-xs text-ink-3 shadow-[var(--shadow-card)]">
    <span>
      Showing page <strong className="text-ink">{page}</strong> of{" "}
      <strong className="text-ink">{totalPages}</strong> ({totalItems} {itemLabel})
    </span>
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="inline-flex items-center gap-1 rounded-xl border border-line bg-sheet px-3 py-1.5 font-medium text-ink transition hover:bg-paper cursor-pointer disabled:opacity-50"
      >
        <ChevronLeft className="h-3.5 w-3.5" /> Previous
      </button>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex items-center gap-1 rounded-xl border border-line bg-sheet px-3 py-1.5 font-medium text-ink transition hover:bg-paper cursor-pointer disabled:opacity-50"
      >
        Next <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  </div>
);