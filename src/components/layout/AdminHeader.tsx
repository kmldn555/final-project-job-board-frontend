import { Link } from "react-router";
import { PanelLeft, Sparkles } from "lucide-react";

const QUICK_LINKS = [
  { to: "/admin/jobs", label: "Lowongan" },
  { to: "/admin/interviews", label: "Interview" },
  { to: "/admin/analytics", label: "Analitik" },
];

export const AdminHeader = ({ onToggleSidebar }: { onToggleSidebar: () => void }) => {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-sheet/95 px-4 backdrop-blur-xs lg:px-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Buka atau tutup sidebar"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-sheet text-ink hover:bg-paper cursor-pointer"
        >
          <PanelLeft className="h-4 w-4" />
        </button>
        <nav className="hidden items-center gap-4 text-xs font-semibold text-ink-3 md:flex">
          {QUICK_LINKS.map((item) => (
            <Link key={item.to} to={item.to} className="transition-colors hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden items-center gap-1 rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-ink sm:inline-flex">
          <Sparkles className="h-3 w-3" /> Data Real-time
        </span>
        <div className="flex items-center gap-2.5 pl-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-accent">
            B
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-bold leading-none text-ink">Budi</p>
            <p className="mt-0.5 text-[11px] text-ink-3">Admin Perusahaan</p>
          </div>
        </div>
      </div>
    </header>
  );
};