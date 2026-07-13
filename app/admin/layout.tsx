"use client";
import React, { useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";
import AdminRoute from "@/components/AdminRoute";
import { ToastContainer } from "@/components/Toast";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AdminRoute>
      <div className="min-h-screen bg-zinc-900">
        <AdminSidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
        <AdminTopbar onMenuClick={() => setMobileOpen(true)} sidebarCollapsed={collapsed} />
        <main
          className="pt-16 transition-all duration-300"
          style={{ marginLeft: collapsed ? "64px" : "256px" }}
        >
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
        <ToastContainer />
      </div>
    </AdminRoute>
  );
}
