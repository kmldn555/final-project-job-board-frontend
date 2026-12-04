import { useAuthStore } from "@/stores/authStore";
import type { AuthUser } from "@/types/auth";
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

  // Tunggu sampai pemeriksaan session selesai
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-500">Checking authentication...</p>
      </div>
    );
  }

  // Guest diarahkan ke login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // User tidak memiliki izin untuk halaman tersebut
  if (!allowedRoles.includes(user.role)) {
    if (user.role === "ADMIN") {
      return <Navigate to="/admin/analytics" replace />;
    }

    if (user.role === "DEVELOPER") {
      return <Navigate to="/list-assessment" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
