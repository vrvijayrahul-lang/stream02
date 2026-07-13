"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, Film, Tv, List, Tag, Users, 
  Settings, LogOut, ChevronLeft, ChevronRight, 
  Menu, X, BarChart3, Bell, Star, ImagePlus, Home
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { section: "Overview", items: [
    { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/admin/analytics", icon: BarChart3, label: "Analytics" },
  ]},
  { section: "Content", items: [
    { href: "/admin/movies", icon: Film, label: "Movies" },
    { href: "/admin/series", icon: Tv, label: "TV Series" },
    { href: "/admin/genres", icon: Tag, label: "Genres" },
    { href: "/admin/categories", icon: List, label: "Categories" },
    { href: "/admin/featured", icon: Star, label: "Featured" },
  ]},
  { section: "Users", items: [
    { href: "/admin/users", icon: Users, label: "Manage Users" },
    { href: "/admin/notifications", icon: Bell, label: "Notifications" },
  ]},
  { section: "Site", items: [
    { href: "/admin/settings", icon: Settings, label: "Site Settings" },
  ]},
];

interface AdminSidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}

export default function AdminSidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: AdminSidebarProps) {
  const pathname = usePathname();
  const { logout, profile } = useAuth();

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed top-0 left-0 h-full z-40 flex flex-col bg-zinc-950 border-r border-white/5 transition-all duration-300",
        collapsed ? "w-16" : "w-64",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-white/5 shrink-0">
          {!collapsed && (
            <span className="text-netflix-red font-black text-xl font-heading tracking-tight">STREAME</span>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex ml-auto p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1.5 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          {NAV_ITEMS.map(section => (
            <div key={section.section} className="mb-4">
              {!collapsed && (
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 mb-1.5">{section.section}</p>
              )}
              {section.items.map(item => {
                const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 mb-0.5",
                      isActive
                        ? "bg-netflix-red/20 text-netflix-red border border-netflix-red/30"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon className="w-5 h-5 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
              {!collapsed && <div className="my-2 border-t border-white/5" />}
            </div>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-2 border-t border-white/5 shrink-0">
          <Link href="/" className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all mb-1",
          )}>
            <Home className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Back to Site</span>}
          </Link>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
