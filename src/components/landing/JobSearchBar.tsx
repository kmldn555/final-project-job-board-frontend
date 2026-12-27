import type { FormEvent } from "react";
import { ArrowRight, LayoutGrid, LocateFixed, LoaderCircle, Search, X } from "lucide-react";
import { popularSearches } from "../../data/landingMockData";
import CityCombobox from "../location/CityCombobox";
import type { JobCategory, JobSearchQuery } from "../../types/landing";

interface JobSearchBarProps {
  query: JobSearchQuery;
  categories: JobCategory[];
  onQueryChange: (query: JobSearchQuery) => void;
  onSearch: (query: JobSearchQuery) => void;
  onUseMyLocation?: () => void;
  isLocating?: boolean;
}

export default function JobSearchBar({
  query,
  categories,
  onQueryChange,
  onSearch,
  onUseMyLocation,
  isLocating = false,
}: JobSearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch({
      keyword: query.keyword.trim(),
      location: query.location.trim(),
      categoryId: query.categoryId,
    });
  };

  const handleQuickSearch = (value: string) => {
    const nextQuery = { ...query, keyword: value };
    onQueryChange(nextQuery);
    onSearch(nextQuery);
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 rounded-2xl border border-line bg-sheet p-3 shadow-xl shadow-ink/10 sm:flex-row sm:items-center"
      >
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2 transition focus-within:bg-paper">
          <Search className="h-5 w-5 shrink-0 text-ink-3" aria-hidden="true" />
          <span className="sr-only">Job title or keyword</span>
          <input
            type="text"
            value={query.keyword}
            onChange={(event) =>
              onQueryChange({ ...query, keyword: event.target.value })
            }
            placeholder="Role or keyword"
            className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
          />
          {query.keyword && (
            <button
              type="button"
              onClick={() => onQueryChange({ ...query, keyword: "" })}
              title="Hapus kata kunci"
              aria-label="Hapus kata kunci"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-3 transition hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </label>

        <div className="hidden h-8 w-px bg-line sm:block" aria-hidden="true" />

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <CityCombobox
            value={null}
            onSelect={(city) =>
              onQueryChange({ ...query, location: city.shortName })
            }
            placeholder={query.location || "Kota atau remote"}
            buttonClassName="border-0 bg-transparent px-3 py-2 hover:border-0 hover:bg-paper"
            className="min-w-0 flex-1"
          />
          {onUseMyLocation && (
            <button
              type="button"
              onClick={onUseMyLocation}
              disabled={isLocating}
              title="Gunakan lokasi saya"
              aria-label="Gunakan lokasi saya"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-3 transition hover:bg-accent-soft hover:text-accent-ink disabled:cursor-wait disabled:opacity-60"
            >
              {isLocating ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
          {query.location && (
            <button
              type="button"
              onClick={() => onQueryChange({ ...query, location: "" })}
              className="shrink-0 text-xs font-semibold text-ink-3 underline underline-offset-2 hover:text-ink"
            >
              Hapus
            </button>
          )}
        </div>

        <div className="hidden h-8 w-px bg-line sm:block" aria-hidden="true" />

        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2 transition focus-within:bg-paper">
          <LayoutGrid className="h-5 w-5 shrink-0 text-ink-3" aria-hidden="true" />
          <span className="sr-only">Job category</span>
          <select
            value={query.categoryId}
            onChange={(event) =>
              onQueryChange({ ...query, categoryId: event.target.value })
            }
            className="w-full cursor-pointer bg-transparent text-sm text-ink outline-none"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Search Jobs
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
        <span className="text-ink-3">Popular:</span>
        {popularSearches.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => handleQuickSearch(item)}
            className="rounded-full border border-line bg-white px-3 py-1 text-ink-3 transition hover:border-accent hover:bg-accent-soft hover:text-ink"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
