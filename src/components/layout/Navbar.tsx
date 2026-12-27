import { useState } from "react";
import { Link, useLocation } from "react-router";
import { BriefcaseBusiness, LogOut, Menu, X } from "lucide-react";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import EmailVerificationBanner from "@/components/auth/EmailVerificationBanner";
import { getRoleHomePath } from "@/lib/auth-redirect";
import { useAuthStore } from "@/stores/authStore";
import { useLogout } from "@/hooks/useAuth";
import type { AuthUser } from "@/types/auth";

interface NavItem {
  label: string;
  to?: string;
  href?: string;
}

const guestLinks: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Find Jobs", to: "/jobs" },
  { label: "Categories", href: "/#categories" },
  { label: "Companies", to: "/companies" },
  { label: "Salary Guide", href: "/#salary-guide" },
  { label: "For Employers", href: "/#employers" },
];

const guestSecondaryLinks: NavItem[] = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Help", href: "/#faq" },
];

const roleLinks: Record<AuthUser["role"], NavItem[]> = {
  USER: [
    { label: "Beranda", to: "/" },
    { label: "Cari Lowongan", to: "/jobs" },
    { label: "Perusahaan", to: "/companies" },
    { label: "Assessment", to: "/user-list-assessment" },
    { label: "Riwayat", to: "/assessment-history" },
  ],
  ADMIN: [
    { label: "Dashboard", to: "/admin/analytics" },
    { label: "Cari Lowongan", to: "/jobs" },
    { label: "Perusahaan", to: "/companies" },
    { label: "Profil Perusahaan", to: "/admin/company-profile" },
  ],
  DEVELOPER: [
    { label: "Daftar Assessment", to: "/list-assessment" },
    { label: "Buat Assessment", to: "/create-assessment" },
    { label: "Cari Lowongan", to: "/jobs" },
  ],
};

const isActivePath = (pathname: string, to: string) =>
  pathname === to || pathname.startsWith(`${to}/`);

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const { pathname } = useLocation();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();

  const links = user ? roleLinks[user.role] : guestLinks;
  const secondaryLinks = user ? [] : guestSecondaryLinks;

  const profilePath =
    user?.role === "USER"
      ? "/profile"
      : user?.role === "ADMIN"
        ? "/admin/company-profile"
        : null;

  const initials =
    user?.fullName
      ?.split(" ")
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  const closeMenu = () => setIsMenuOpen(false);

  const openLogoutDialog = () => {
    closeMenu();
    setIsLogoutDialogOpen(true);
  };

  const closeLogoutDialog = () => setIsLogoutDialogOpen(false);

  const handleConfirmLogout = () => {
    setIsLogoutDialogOpen(false);
    logoutMutation.mutate();
  };

  const renderDesktopLink = (link: NavItem) => {
    const active = link.to ? isActivePath(pathname, link.to) : false;
    const className = `text-sm font-medium transition ${
      active ? "text-ink font-semibold" : "text-ink-2 hover:text-accent-ink"
    }`;

    return link.to ? (
      <Link
        key={link.label}
        to={link.to}
        aria-current={active ? "page" : undefined}
        className={className}
      >
        {link.label}
      </Link>
    ) : (
      <a key={link.label} href={link.href} className={className}>
        {link.label}
      </a>
    );
  };

  const renderMobileLink = (link: NavItem) => {
    const active = link.to ? isActivePath(pathname, link.to) : false;
    const className = `flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition ${
      active
        ? "bg-accent-soft text-ink"
        : "text-ink-2 hover:bg-paper hover:text-ink"
    }`;

    return link.to ? (
      <Link
        key={link.label}
        to={link.to}
        onClick={closeMenu}
        aria-current={active ? "page" : undefined}
        className={className}
      >
        {link.label}
      </Link>
    ) : (
      <a
        key={link.label}
        href={link.href}
        onClick={closeMenu}
        className={className}
      >
        {link.label}
      </a>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to={user ? getRoleHomePath(user.role) : "/"}
          onClick={closeMenu}
          className="flex items-center gap-2.5"
          aria-label="HireHub — home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-accent">
            <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-ink">
            Hire<span className="text-accent-ink">Hub</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-6 lg:flex xl:gap-8"
          aria-label="Main navigation"
        >
          {links.map(renderDesktopLink)}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link
                to={getRoleHomePath(user.role)}
                className="rounded-xl border border-line px-3.5 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
              >
                Dashboard
              </Link>

              {profilePath ? (
                <Link
                  to={profilePath}
                  className="flex items-center gap-2 rounded-xl border border-transparent py-1 pl-1 pr-2 transition hover:border-line hover:bg-paper"
                  title="Buka profil akun"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink text-[11px] font-bold text-accent">
                    {user.profilePic ? (
                      <img
                        src={user.profilePic}
                        alt={user.fullName ?? user.email}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                  <span className="max-w-35 truncate text-sm font-semibold text-ink xl:block">
                    {user.fullName || user.email}
                  </span>
                </Link>
              ) : (
                <div
                  className="flex items-center gap-2 py-1 pl-1 pr-2"
                  title={
                    user.fullName
                      ? `${user.fullName} (${user.email})`
                      : user.email
                  }
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink text-[11px] font-bold text-accent">
                    {user.profilePic ? (
                      <img
                        src={user.profilePic}
                        alt={user.fullName ?? user.email}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                  <span className="max-w-35 truncate text-sm font-semibold text-ink xl:block">
                    {user.fullName || user.email}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={openLogoutDialog}
                disabled={logoutMutation.isPending}
                aria-label="Logout"
                title="Logout"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-ink-2 transition hover:bg-paper hover:text-ink"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-accent px-4 py-2 text-sm font-bold text-ink shadow-sm transition hover:bg-accent-ink hover:text-white"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-line text-ink transition hover:bg-paper lg:hidden"
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <EmailVerificationBanner />

      {isMenuOpen && (
        <nav
          id="mobile-menu"
          className="max-h-[calc(100vh-8rem)] overflow-y-auto border-t border-line bg-white px-4 py-4 shadow-lg lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col">
            {[...links, ...secondaryLinks].map(renderMobileLink)}
          </div>

          <div className="mt-4 border-t border-line pt-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-paper px-3 py-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink text-xs font-bold text-accent">
                    {user.profilePic ? (
                      <img
                        src={user.profilePic}
                        alt={user.fullName ?? user.email}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {user.fullName || user.email}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-3">
                      {user.role === "USER"
                        ? "Kandidat"
                        : user.role === "ADMIN"
                          ? "Admin Perusahaan"
                          : "Developer"}
                    </p>
                  </div>
                </div>

                <Link
                  to={getRoleHomePath(user.role)}
                  onClick={closeMenu}
                  className="block rounded-xl border border-line px-3 py-3 text-center text-sm font-semibold text-ink"
                >
                  Dashboard
                </Link>

                {profilePath && (
                  <Link
                    to={profilePath}
                    onClick={closeMenu}
                    className="block rounded-xl border border-line px-3 py-3 text-center text-sm font-semibold text-ink"
                  >
                    Profil Saya
                  </Link>
                )}

                <button
                  type="button"
                  onClick={openLogoutDialog}
                  disabled={logoutMutation.isPending}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-3 text-sm font-semibold text-red-600 disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" />
                  {logoutMutation.isPending ? "Logging out..." : "Logout"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-xl border border-line px-3 py-3 text-center text-sm font-semibold text-ink"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="rounded-xl bg-accent px-3 py-3 text-center text-sm font-bold text-ink"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}

      <ConfirmDialog
        open={isLogoutDialogOpen}
        title="Keluar dari akun?"
        description="Kamu akan keluar dari sesi ini dan perlu login kembali untuk mengakses fitur akun."
        confirmLabel="Ya, logout"
        cancelLabel="Batal"
        tone="danger"
        isPending={logoutMutation.isPending}
        onConfirm={handleConfirmLogout}
        onCancel={closeLogoutDialog}
      />
    </header>
  );
}
