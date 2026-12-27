import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, MapPin, Search } from "lucide-react";
import {
  cityDisplayName,
  cityLabel,
  findCityByCode,
  searchCities,
} from "../../lib/geo";
import type { IndonesiaCity } from "../../data/indonesiaRegions";

interface CityComboboxProps {
  value?: string | null;
  onSelect: (city: IndonesiaCity) => void;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
  disabled?: boolean;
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

export default function CityCombobox({
  value,
  onSelect,
  placeholder = "Pilih kota",
  className = "",
  buttonClassName = "",
  disabled = false,
}: CityComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const [position, setPosition] = useState<PanelPosition | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const cities = useMemo(() => searchCities(query), [query]);
  const selected = useMemo(() => findCityByCode(value), [value]);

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

  const choose = (city: IndonesiaCity) => {
    onSelect(city);
    closeMenu();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((current) => Math.min(current + 1, cities.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const city = cities[highlighted];
      if (city) choose(city);
    } else if (event.key === "Escape") {
      closeMenu();
    }
  };

  const selectedLabel = selected
    ? cityLabel(selected)
    : value
      ? "Lokasi terpilih"
      : placeholder;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        className={`inline-flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-sheet px-3 py-2.5 text-left text-sm text-ink transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 ${buttonClassName}`}
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-ink-3" aria-hidden="true" />
          <span
            className={`truncate ${selected || value ? "font-medium" : "text-ink-3"}`}
          >
            {selectedLabel}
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
                <span className="sr-only">Cari kota</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setHighlighted(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Cari kota atau kabupaten..."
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
              {!query && (
                <li className="px-3 py-1.5 text-[11px] font-semibold tracking-wide text-ink-3 uppercase">
                  Kota populer
                </li>
              )}
              {cities.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-ink-3">
                  Kota tidak ditemukan.
                </li>
              )}
              {cities.map((city, index) => (
                <li key={city.code} role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={city.code === value}
                    onMouseEnter={() => setHighlighted(index)}
                    onClick={() => choose(city)}
                    className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition ${
                      index === highlighted
                        ? "bg-accent-soft"
                        : "bg-transparent"
                    } ${city.code === value ? "font-semibold text-ink" : "text-ink-2"}`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">
                        {cityDisplayName(city)}
                      </span>
                      <span className="block truncate text-xs text-ink-3">
                        {city.type === "kota" ? "Kota" : "Kabupaten"} ·{" "}
                        {city.province}
                      </span>
                    </span>
                    {city.code === value && (
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}
