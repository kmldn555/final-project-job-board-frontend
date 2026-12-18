import { Link, useLocation } from "react-router";
import { LogOut, PanelLeft, Sparkles } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useLogout } from "@/hooks/useAuth";
import ConfirmDialog from "../ui/confirm-dialog";

const QUICK_LINKS = [
  { to: "/jobs", label: "Lowongan" },
  { to: "/admin/analytics", label: "Analitik" },
  { to: "/admin/company-profile", label: "Profil Perusahaan" },
];

export const AdminHeader = ({
  onToggleSidebar,
}: {
  onToggleSidebar: () => void;
}) => {
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const { pathname } = useLocation();

  const initials =
    user?.fullName
      ?.split(" ")
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "A";

  const handleConfirmLogout = () => {
    setIsLogoutDialogOpen(false);
    logoutMutation.mutate();
  };
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-sheet/95 px-4 backdrop-blur-xs lg:px-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Buka atau tutup sidebar"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-sheet text-ink hover:bg-paper cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <PanelLeft className="h-4 w-4" />
        </button>
        <nav className="hidden items-center gap-4 text-xs font-semibold text-ink-3 md:flex">
          {QUICK_LINKS.map((item) => {
            const active =
              pathname === item.to || pathname.startsWith(`${item.to}/`);

            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-2 py-1 transition-colors ${
                  active
                    ? "bg-accent-soft text-ink"
                    : "hover:bg-paper hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        {/* <span className="hidden items-center gap-1 rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-ink sm:inline-flex">
          <Sparkles className="h-3 w-3" /> Data Real-time
        </span> */}
        <button
          type="button"
          onClick={() => setIsLogoutDialogOpen(true)}
          disabled={logoutMutation.isPending}
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">
            {logoutMutation.isPending ? "Logging out..." : "Logout"}
          </span>
        </button>
        <div className="flex items-center gap-2.5 pl-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink text-xs font-bold text-accent">
            {user?.profilePic ? (
              <img
                src={user.profilePic}
                alt={user.fullName ?? user.email}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-bold leading-none text-ink">
              {user?.fullName || user?.email}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-3">Admin Perusahaan</p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={isLogoutDialogOpen}
        title="Keluar dari akun?"
        description="Kamu akan keluar dari sesi ini dan perlu login kembali untuk mengakses dashboard perusahaan."
        confirmLabel="Ya, logout"
        cancelLabel="Batal"
        tone="danger"
        isPending={logoutMutation.isPending}
        onConfirm={handleConfirmLogout}
        onCancel={() => setIsLogoutDialogOpen(false)}
      />
    </header>
  );
};
