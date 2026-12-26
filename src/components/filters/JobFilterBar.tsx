// [FE] src/components/filters/JobFilterBar.tsx
import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { JOB_CATEGORIES, type JobListParams } from "@/types/job.types";

interface JobFilterBarProps {
  params: JobListParams;
  onChangeParams: (next: Partial<JobListParams>) => void;
}

const INPUT_CLS =
  "w-full rounded-xl border border-line bg-sheet px-3.5 py-2 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none";

export const JobFilterBar = ({ params, onChangeParams }: JobFilterBarProps) => {
  const [searchInput, setSearchInput] = useState(params.search);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== params.search) onChangeParams({ search: searchInput, page: 1 });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, params.search, onChangeParams]);

  return (
    <div className="rounded-2xl border border-line bg-sheet p-4 shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-ink-3" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search job title..."
            className={`${INPUT_CLS} pl-10`}
          />
        </div>

        <select
          value={params.category}
          onChange={(e) => onChangeParams({ category: e.target.value, page: 1 })}
          className={`${INPUT_CLS} cursor-pointer md:col-span-3`}
        >
          <option value="">All Categories</option>
          {JOB_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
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
          <option value="createdAt:desc">Sort: Newest Created</option>
          <option value="createdAt:asc">Sort: Oldest Created</option>
          <option value="deadline:asc">Deadline: Closest First</option>
          <option value="deadline:desc">Deadline: Farthest First</option>
          <option value="jobTitle:asc">Title: A - Z</option>
          <option value="jobTitle:desc">Title: Z - A</option>
        </select>
      </div>
    </div>
  );
};