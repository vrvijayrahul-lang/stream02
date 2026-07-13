"use client";
import React, { useState } from "react";
import { Menu, Search, Bell, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";

interface AdminTopbarProps {
  onMenuClick: () => void;
  sidebarCollapsed: boolean;
}

export default function AdminTopbar({ onMenuClick, sidebarCollapsed }: AdminTopbarProps) {
  const { user, profile } = useAuth();

  return (
    <header className={`fixed top-0 right-0 z-30 h-16 bg-zinc-950 border-b border-white/5 flex items-center justify-between px-4 sm:px-6 transition-all duration-300 ${sidebarCollapsed ? "lg:left-16" : "lg:left-64"} left-0`}>
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-semibold text-gray-400 hidden sm:block">Admin Dashboard</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden sm:flex items-center">
          <Search className="absolute left-3 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-white/5 border border-white/10 text-white text-sm rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-netflix-red w-44 placeholder:text-gray-600 transition-colors"
          />
        </div>

        <button className="relative p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/5">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-netflix-red rounded-full" />
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-netflix-red flex items-center justify-center text-white font-bold text-sm">
            {profile?.photoURL ? (
              <Image src={profile.photoURL} alt={profile.displayName || "Admin"} width={32} height={32} className="object-cover" />
            ) : (
              (profile?.displayName || user?.email || "A")[0].toUpperCase()
            )}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-white leading-tight">{profile?.displayName || "Admin"}</p>
            <p className="text-xs text-gray-500 leading-tight">{profile?.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
