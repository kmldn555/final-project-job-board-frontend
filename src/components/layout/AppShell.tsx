import { LoaderCircle } from "lucide-react";
import { Outlet } from "react-router";
import { useAuthStore } from "@/stores/authStore";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { UserLayout } from "./UserLayout";

function PublicShell() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

/**
 * Shell untuk halaman yang dipakai bersama guest dan user login (contoh: /jobs).
 * Kandidat tetap berada di dalam dashboard-nya, sedangkan guest dan role lain
 * memakai navbar publik.
 */
export default function AppShell() {
  const role = useAuthStore((state) => state.user?.role);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  // Tunggu pengecekan session selesai supaya navbar guest tidak sempat muncul
  // untuk user yang sudah login saat hard refresh.
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <span className="flex items-center gap-2 text-sm text-ink-3">
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          Memeriksa sesi...
        </span>
      </div>
    );
  }

  return role === "USER" ? <UserLayout flush /> : <PublicShell />;
}
