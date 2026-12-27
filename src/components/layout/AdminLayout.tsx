// [FE] src/components/layout/AdminLayout.tsx
import { useState } from "react";
import { Outlet } from "react-router";
import { NuqsAdapter } from "nuqs/adapters/react-router/v8";
import { ConfirmActionModal } from "../modals/ConfirmActionModal";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";
import EmailVerificationBanner from "../auth/EmailVerificationBanner";

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <NuqsAdapter>
      <div className="flex min-h-screen w-full bg-paper text-ink">
        {sidebarOpen && (
          <div
            onClick={handleCloseSidebar}
            className="fixed inset-0 z-30 bg-ink/40 backdrop-blur-xs lg:hidden"
          />
        )}
        <AdminSidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader onToggleSidebar={() => setSidebarOpen((v) => !v)} />
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
        <ConfirmActionModal />
      </div>
    </NuqsAdapter>
  );
};