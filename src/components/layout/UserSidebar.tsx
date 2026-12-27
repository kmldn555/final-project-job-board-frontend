import { useLocation, useNavigate } from "react-router";
import {
  BadgeCheck,
  Bookmark,
  BriefcaseBusiness,
  ClipboardList,
  FileText,
  History,
  LayoutDashboard,
  UserRound,
  X,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

const USER_MENUS = [
  { path: "/user-dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/jobs", label: "Cari Lowongan", icon: BriefcaseBusiness },
  { path: "/applications", label: "Lamaran Saya", icon: FileText },
  { path: "/saved-jobs", label: "Lowongan Tersimpan", icon: Bookmark },
  { path: "/user-list-assessment", label: "Assessment", icon: ClipboardList },
  { path: "/assessment-history", label: "Riwayat Assessment", icon: History },
  {
    path: "/verification-certificate",
    label: "Verifikasi Sertifikat",
    icon: BadgeCheck,
  },
  { path: "/profile", label: "Profil Saya", icon: UserRound },
];

interface UserSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserSidebar = ({ isOpen, onClose }: UserSidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const handleNavigate = (path: string) => {
    navigate(path);

    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  const initials =
    user?.fullName
      ?.split(" ")
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 shrink-0 overflow-hidden border-r border-line bg-sheet transition-[width,transform] duration-300 ease-in-out will-change-[width,transform] lg:sticky lg:top-0 lg:h-screen lg:self-start lg:translate-x-0 ${
        isOpen
          ? "w-64 translate-x-0 lg:w-64"
          : "w-64 -translate-x-full lg:w-0 lg:border-r-0"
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
                Hire<span className="text-accent-ink">Hub</span>
              </p>
              <p className="text-[11px] font-medium text-ink-3">
                User Dashboard
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-ink-3 hover:text-ink lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="whitespace-nowrap px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-ink-3">
            Menu
          </p>
          <ul className="space-y-1">
            {USER_MENUS.map(({ path, label, icon: Icon }) => {
              const active =
                path === "/jobs"
                  ? location.pathname === "/jobs" ||
                    location.pathname.startsWith("/jobs/")
                  : location.pathname.startsWith(path);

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
            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink text-[11px] font-bold text-accent">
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
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">
                {user?.fullName || "Kandidat"}
              </p>
              <p className="truncate text-[11px] text-ink-3">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
