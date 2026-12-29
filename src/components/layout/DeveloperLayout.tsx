import { useState, type ReactNode } from "react";
import { Outlet } from "react-router";

import { DeveloperHeader } from "./DeveloperHeader";
import { DeveloperSidebar } from "./DeveloperSidebar";

export const DeveloperLayout = ({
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

      <DeveloperSidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DeveloperHeader onToggleSidebar={() => setSidebarOpen((v) => !v)} />

        <main
          className={
            flush
              ? "w-full min-w-0 flex-1"
              : "mx-auto w-full max-w-7xl min-w-0 flex-1 p-4 md:p-6 lg:p-8"
          }
        >
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
};
