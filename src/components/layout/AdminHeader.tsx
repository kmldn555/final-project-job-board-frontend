// [FE] src/components/layout/AdminHeader.tsx
import { Link, useNavigate } from "react-router";
import { LogOut, PanelLeft, Sparkles } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { axiosInstance } from "@/lib/axios";

const QUICK_LINKS = [
  { to: "/admin/jobs", label: "Lowongan" },
  { to: "/admin/interviews", label: "Interview" },
  { to: "/admin/analytics", label: "Analitik" },
];

const getDisplayName = (user: { fullName?: string | null; name?: string | null; email?: string } | null) =>
  user?.fullName || user?.name || user?.email?.split("@")[0] || "Admin";

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "A";

export const AdminHeader = ({ onToggleSidebar }: { onToggleSidebar: () => void }) => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const displayName = getDisplayName(user);
  const initials = getInitials(displayName);

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/auth/logout");
    } finally {
      clearAuth();
      navigate("/login", { replace: true });
    }
  };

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
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink text-xs font-bold text-accent">
            {initials}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-bold leading-none text-ink">{displayName}</p>
            <p className="mt-0.5 text-[11px] text-ink-3">
              {user?.email || "Admin Perusahaan"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Keluar"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-sheet px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
};