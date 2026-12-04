import { useState } from "react";
import { Link } from "react-router";
import { BriefcaseBusiness, LogOut, Menu, X } from "lucide-react";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { useAuthStore } from "@/stores/authStore";
import { useLogout } from "@/hooks/useAuth";

interface NavItem {
  label: string;
  to?: string;
  href?: string;
}

const primaryLinks: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Find Jobs", to: "/jobs" },
  { label: "Categories", href: "#categories" },
  { label: "Companies", href: "#companies" },
  { label: "Salary Guide", href: "#salary-guide" },
  { label: "For Employers", href: "#employers" },
];

const secondaryLinks: NavItem[] = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Help", href: "#faq" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();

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

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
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
          {primaryLinks.map((link) =>
            link.to ? (
              <Link
                key={link.label}
                to={link.to}
                className="text-sm font-medium text-ink-2 transition hover:text-accent-ink"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-ink-2 transition hover:text-accent-ink"
              >
                {link.label}
              </a>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <span className="text-sm font-medium text-ink">
                {user.fullName || user.email}
              </span>

              <button
                type="button"
                onClick={openLogoutDialog}
                disabled={logoutMutation.isPending}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                {logoutMutation.isPending ? "Logging out..." : "Logout"}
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
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink transition hover:bg-paper lg:hidden"
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-menu"
          className="max-h-[calc(100vh-8rem)] overflow-y-auto border-t border-line bg-white px-4 py-4 shadow-lg lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col">
            {[...primaryLinks, ...secondaryLinks].map((link) =>
              link.to ? (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-2 transition hover:bg-paper hover:text-ink"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-2 transition hover:bg-paper hover:text-ink"
                >
                  {link.label}
                </a>
              ),
            )}
          </div>

          <div className="mt-4 border-t border-line pt-4">
            {user ? (
              <div className="space-y-3">
                <p className="px-3 text-sm font-medium text-ink">
                  {user.fullName || user.email}
                </p>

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
