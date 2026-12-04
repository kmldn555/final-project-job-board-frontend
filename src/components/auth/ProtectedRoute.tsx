import { getRoleHomePath } from "@/lib/auth-redirect";
import { useAuthStore } from "@/stores/authStore";
import type { AuthUser } from "@/types/auth";
import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

type ProtectedRouteProps = {
  allowedRoles: AuthUser["role"][];
  children: ReactNode;
};

export default function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const location = useLocation();

  // Tunggu sampai pengecekan session / refresh token selesai
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Checking authentication...
        </div>
      </div>
    );
  }

  // Belum login -> simpan halaman tujuan supaya bisa kembali setelah login
  if (!isAuthenticated || !user) {
    const from = `${location.pathname}${location.search}${location.hash}`;

    return <Navigate to="/login" replace state={{ from }} />;
  }

  // Sudah login tapi role tidak sesuai -> arahkan ke halaman utama role-nya
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <>{children}</>;
}
