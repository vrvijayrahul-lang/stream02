"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, Bell, ChevronDown, LogOut, User, Bookmark, Heart, Settings, LayoutDashboard, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/movies" },
  { label: "TV Series", href: "/series" },
  { label: "Genres", href: "/genres" },
  { label: "New & Popular", href: "/new" },
];

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (showSearch && searchRef.current) searchRef.current.focus();
  }, [showSearch]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSearch(false);
      setSearchQuery("");
    }
  };

  const isAdmin = profile?.role === "ADMIN" || profile?.role === "SUPER_ADMIN";

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
      scrolled ? "bg-netflix-black shadow-xl" : "bg-gradient-to-b from-black/80 to-transparent"
    )}>
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="text-netflix-red font-heading font-black text-2xl tracking-tight">STREAME</span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-gray-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Search */}
          {showSearch ? (
            <form onSubmit={handleSearch} className="flex items-center bg-netflix-black/90 border border-white/20 rounded-lg overflow-hidden">
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Titles, people, genres..."
                className="bg-transparent text-white text-sm px-4 py-2 w-48 sm:w-64 focus:outline-none placeholder:text-gray-500"
              />
              <button type="submit" className="px-3 py-2 text-gray-400 hover:text-white">
                <Search className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => setShowSearch(false)} className="px-3 py-2 text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <button onClick={() => setShowSearch(true)} className="p-2 text-gray-300 hover:text-white transition-colors rounded-lg hover:bg-white/5">
              <Search className="w-5 h-5" />
            </button>
          )}

          {user ? (
            <>
              <button className="p-2 text-gray-300 hover:text-white transition-colors rounded-lg hover:bg-white/5 relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-netflix-red rounded-full" />
              </button>

              {/* User dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  id="user-menu-button"
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 p-1 rounded-lg hover:bg-white/5 transition-all"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-netflix-red flex items-center justify-center text-white font-bold text-sm">
                    {profile?.photoURL ? (
                      <Image src={profile.photoURL} alt={profile.displayName || "User"} width={32} height={32} className="object-cover" />
                    ) : (
                      (profile?.displayName || user.email || "U")[0].toUpperCase()
                    )}
                  </div>
                  <ChevronDown className={cn("w-4 h-4 text-gray-400 transition-transform", showDropdown && "rotate-180")} />
                </button>

                {showDropdown && (
                  <div className="absolute right-0 top-12 w-56 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl py-1.5 z-50">
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-white font-medium text-sm truncate">{profile?.displayName || "User"}</p>
                      <p className="text-gray-400 text-xs truncate">{user.email}</p>
                    </div>
                    <DropdownLink href="/profile" icon={<User className="w-4 h-4" />} label="Profile" onClick={() => setShowDropdown(false)} />
                    <DropdownLink href="/watchlist" icon={<Bookmark className="w-4 h-4" />} label="My Watchlist" onClick={() => setShowDropdown(false)} />
                    <DropdownLink href="/favorites" icon={<Heart className="w-4 h-4" />} label="Favorites" onClick={() => setShowDropdown(false)} />
                    {isAdmin && (
                      <>
                        <div className="my-1 border-t border-white/10" />
                        <DropdownLink href="/admin" icon={<LayoutDashboard className="w-4 h-4" />} label="Admin Dashboard" onClick={() => setShowDropdown(false)} />
                      </>
                    )}
                    <div className="my-1 border-t border-white/10" />
                    <button
                      onClick={() => { logout(); setShowDropdown(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="text-sm text-white hover:text-gray-300 px-4 py-2 transition-colors">Sign In</Link>
              <Link href="/register" className="text-sm bg-netflix-red hover:bg-netflix-red-hover text-white px-4 py-2 rounded-lg font-medium transition-colors">Get Started</Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden p-2 text-gray-300 hover:text-white rounded-lg hover:bg-white/5 transition-all">
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="md:hidden bg-netflix-black border-t border-white/10 px-4 py-4 flex flex-col gap-2">
          {NAV_LINKS.map(link => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenu(false)}
              className="text-gray-300 hover:text-white py-2 px-3 rounded-lg hover:bg-white/5 transition-all text-sm"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}

function DropdownLink({ href, icon, label, onClick }: { href: string; icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
      {icon}
      {label}
    </Link>
  );
}
