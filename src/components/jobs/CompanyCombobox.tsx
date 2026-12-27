import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Building2,
  Check,
  ChevronDown,
  LoaderCircle,
  Search,
} from "lucide-react";
import { useDebounceValue } from "usehooks-ts";
import {
  usePublicCompanies,
  usePublicCompany,
} from "@/hooks/usePublicCompanies";

interface CompanyComboboxProps {
  /** Slug perusahaan yang sedang aktif. */
  value?: string | null;
  onSelect: (slug: string | null) => void;
}

interface PanelPosition {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}

const PANEL_MIN_WIDTH = 272;
const PANEL_GAP = 8;
const PANEL_MAX_HEIGHT = 320;
const SEARCH_LIMIT = 20;
const SEARCH_DEBOUNCE_MS = 250;

function labelFromSlug(slug: string): string {
  const words = slug
    .split("-")
    .filter((word) => word && !["pt", "cv", "ud", "tbk"].includes(word));

  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function CompanyCombobox({
  value,
  onSelect,
}: CompanyComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const [position, setPosition] = useState<PanelPosition | null>(null);
  const [debouncedQuery] = useDebounceValue(query.trim(), SEARCH_DEBOUNCE_MS);

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const selectedQuery = usePublicCompany(value ?? undefined);
  const companiesQuery = usePublicCompanies(
    {
      search: debouncedQuery || undefined,
      limit: SEARCH_LIMIT,
      sort: "name",
    },
    { enabled: open },
  );

  const companies = companiesQuery.data?.data ?? [];
  const selectedLabel = value
    ? (selectedQuery.data?.data.name ?? labelFromSlug(value))
    : null;

  const updatePosition = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;

    const width = Math.max(rect.width, PANEL_MIN_WIDTH);
    const left = Math.min(
      Math.max(PANEL_GAP, rect.left),
      Math.max(PANEL_GAP, window.innerWidth - width - PANEL_GAP),
    );
    const spaceBelow = window.innerHeight - rect.bottom - PANEL_GAP;
    const spaceAbove = rect.top - PANEL_GAP;
    const openAbove =
      spaceBelow < Math.min(PANEL_MAX_HEIGHT, 240) && spaceAbove > spaceBelow;

    setPosition(
      openAbove
        ? {
            bottom: window.innerHeight - rect.top + PANEL_GAP,
            left,
            width,
            maxHeight: Math.min(PANEL_MAX_HEIGHT, spaceAbove),
          }
        : {
            top: rect.bottom + PANEL_GAP,
            left,
            width,
            maxHeight: Math.min(PANEL_MAX_HEIGHT, Math.max(spaceBelow, 160)),
          },
    );
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !panelRef.current?.contains(target)
      ) {
        setOpen(false);
        setQuery("");
      }
    };

    const handleViewportChange = () => updatePosition();

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open]);

  const openMenu = () => {
    setQuery("");
    setHighlighted(0);
    updatePosition();
    setOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const closeMenu = () => {
    setOpen(false);
    setQuery("");
  };

  const choose = (slug: string | null) => {
    onSelect(slug);
    closeMenu();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((current) =>
        Math.min(current + 1, Math.max(companies.length - 1, 0)),
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const company = companies[highlighted];
      if (company) choose(company.slug);
    } else if (event.key === "Escape") {
      closeMenu();
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <span className="block text-xs font-semibold tracking-wide text-ink-2 uppercase">
        Company
      </span>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? closeMenu() : openMenu())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        className="mt-2 inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-line bg-sheet px-3 py-2.5 text-left text-sm text-ink transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <Building2
            className="h-4 w-4 shrink-0 text-ink-3"
            aria-hidden="true"
          />
          <span
            className={`truncate ${selectedLabel ? "font-medium" : "text-ink-3"}`}
          >
            {selectedLabel ?? "All companies"}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-3 transition ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            style={{
              position: "fixed",
              top: position?.top,
              bottom: position?.bottom,
              left: position?.left ?? 0,
              width: position?.width,
              maxWidth: "calc(100vw - 1rem)",
            }}
            className="z-1200 overflow-hidden rounded-xl border border-line bg-sheet shadow-xl"
          >
            <div className="border-b border-line p-2">
              <label className="flex items-center gap-2 rounded-lg bg-paper px-2.5 py-2">
                <Search
                  className="h-4 w-4 shrink-0 text-ink-3"
                  aria-hidden="true"
                />
                <span className="sr-only">Cari perusahaan</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setHighlighted(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Cari nama perusahaan..."
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
                />
              </label>
            </div>

            <ul
              id={listboxId}
              role="listbox"
              style={{ maxHeight: position?.maxHeight ?? PANEL_MAX_HEIGHT }}
              className="overflow-y-auto py-1"
            >
              <li role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={!value}
                  onClick={() => choose(null)}
                  className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition hover:bg-accent-soft ${
                    !value ? "font-semibold text-ink" : "text-ink-2"
                  }`}
                >
                  <span>Semua perusahaan</span>
                  {!value && (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </button>
              </li>

              {!query && (
                <li className="px-3 py-1.5 text-[11px] font-semibold tracking-wide text-ink-3 uppercase">
                  Perusahaan
                </li>
              )}

              {companiesQuery.isLoading ? (
                <li className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-ink-3">
                  <LoaderCircle
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Memuat perusahaan...
                </li>
              ) : companiesQuery.isError ? (
                <li className="px-3 py-6 text-center text-sm text-ink-3">
                  Gagal memuat perusahaan.
                </li>
              ) : companies.length === 0 ? (
                <li className="px-3 py-6 text-center text-sm text-ink-3">
                  Perusahaan tidak ditemukan.
                </li>
              ) : (
                companies.map((company, index) => (
                  <li key={company.id} role="none">
                    <button
                      type="button"
                      role="option"
                      aria-selected={company.slug === value}
                      onMouseEnter={() => setHighlighted(index)}
                      onClick={() => choose(company.slug)}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition ${
                        index === highlighted ? "bg-accent-soft" : ""
                      } ${
                        company.slug === value
                          ? "font-semibold text-ink"
                          : "text-ink-2"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate">{company.name}</span>
                        {(company.city || company.industry) && (
                          <span className="block truncate text-xs text-ink-3">
                            {[company.industry, company.city]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        )}
                      </span>
                      {company.slug === value && (
                        <Check
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}
