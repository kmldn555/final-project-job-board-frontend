import { getRoleHomePath } from "@/lib/auth-redirect";
import { useAuthStore } from "@/stores/authStore";
import type { AuthUser } from "@/types/auth";
import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate } from "react-router";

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

  // Belum login -> sesuai requirement, arahkan ke homepage. Aksi yang memang
  // butuh login (Apply / Simpan lowongan) menangani redirect ke /login sendiri
  // dengan state.from agar pengguna bisa kembali ke halaman lowongan.
  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  // Sudah login tapi role tidak sesuai -> arahkan ke halaman utama role-nya
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <>{children}</>;
}
