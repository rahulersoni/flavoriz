import { useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";

export default function AdminTemplate({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    return (
        <div className="admin-shell min-h-screen">
            <div className="min-h-screen bg-admin-bg text-admin-text dark:bg-gray-950 dark:text-gray-100">
                <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                <div className="min-w-0 lg:pl-admin-sidebar">
                    <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
                    {children}
                </div>
            </div>
        </div>
    );
}