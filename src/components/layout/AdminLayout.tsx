// [FE] src/components/layout/AdminLayout.tsx
import { useState } from "react";
import { Outlet } from "react-router";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";

export const AdminLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div className="flex min-h-screen w-full bg-paper text-ink">
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-30 bg-ink/40 backdrop-blur-xs lg:hidden"
                />
            )}
            <AdminSidebar isOpen={sidebarOpen} onCloseMobile={() => setSidebarOpen(false)} />
            <div className="flex min-w-0 flex-1 flex-col">
                <AdminHeader onToggleSidebar={() => setSidebarOpen((v) => !v)} />
                <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};