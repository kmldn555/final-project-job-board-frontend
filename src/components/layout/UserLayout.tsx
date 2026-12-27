import { useState, type ReactNode } from "react";
import { Outlet } from "react-router";

import { UserHeader } from "./UserHeader";
import { UserSidebar } from "./UserSidebar";
import EmailVerificationBanner from "../auth/EmailVerificationBanner";

export const UserLayout = ({
  children,
  flush = false,
}: {
  children?: ReactNode;
  flush?: boolean;
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen w-full bg-paper text-ink">
      {sidebarOpen && (
        <div
          onClick={handleCloseSidebar}
          className="fixed inset-0 z-30 bg-ink/40 backdrop-blur-xs lg:hidden"
        />
      )}
      <UserSidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />
      <div className="flex min-w-0 flex-1 flex-col">
        <UserHeader onToggleSidebar={() => setSidebarOpen((v) => !v)} />
        <EmailVerificationBanner />
        <main
          className={
            flush
              ? "w-full flex-1"
              : "mx-auto w-full max-w-7xl flex-1 p-4 md:p-6 lg:p-8"
          }
        >
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
};
