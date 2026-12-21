// [FE] src/components/layout/AdminSidebar.tsx
import { useLocation, useNavigate } from "react-router";
import { BarChart3, Briefcase, Building2, CalendarClock, X } from "lucide-react";

const WORKSPACE_MENUS = [
  { path: "/admin/jobs", label: "Job Postings", icon: Briefcase },
  { path: "/admin/interviews", label: "Interviews", icon: CalendarClock },
  { path: "/admin/analytics", label: "Analytics & Reports", icon: BarChart3 },
  { path: "/admin/company-profile", label: "Company Profile", icon: Building2 },
];

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminSidebar = ({ isOpen, onClose }: AdminSidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    navigate(path);
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 shrink-0 overflow-hidden border-r border-line bg-sheet transition-[width,transform] duration-300 ease-in-out will-change-[width,transform] lg:sticky lg:top-0 lg:h-screen lg:self-start ${
        isOpen
          ? "w-64 translate-x-0 lg:w-64"
          : "w-64 -translate-x-full lg:w-0 lg:border-r-0 lg:-translate-x-full"
      }`}
    >
      <div className="flex h-full w-64 flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink font-extrabold text-accent">
              HH
            </div>
            <div className="whitespace-nowrap">
              <p className="text-sm font-extrabold tracking-tight text-ink">
                HireHub
              </p>
              <p className="text-[11px] font-medium text-ink-3">
                Employer Portal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="p-1 text-ink-3 hover:text-ink lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="whitespace-nowrap px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-ink-3">
            Company Workspace
          </p>
          <ul className="space-y-1">
            {WORKSPACE_MENUS.map(({ path, label, icon: Icon }) => {
              const active = location.pathname.startsWith(path);
              return (
                <li key={path}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(path)}
                    className={`flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-ink text-white shadow-xs"
                        : "text-ink-3 hover:bg-paper hover:text-ink"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-accent" : "text-ink-3"
                      }`}
                    />
                    <span>{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="shrink-0 border-t border-line p-4">
          <div className="flex items-center gap-2.5 rounded-xl bg-paper p-3">
            <Building2 className="h-4 w-4 shrink-0 text-ink-2" />
            <p className="truncate text-xs font-semibold text-ink">HireHub</p>
          </div>
        </div>
      </div>
    </aside>
  );
};