"use client";
import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ContentRow } from "@/components/ContentRow";
import { getWatchlist, getWatchHistory, getFavorites } from "@/services/contentService";
import { getMovieById, getSeriesById } from "@/services/contentService";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer } from "@/components/Toast";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, Heart, History, User, Edit2, LogOut, Camera } from "lucide-react";
import { ContentRowSkeleton } from "@/components/Skeleton";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/utils";

type Tab = "watchlist" | "favorites" | "history";

export default function ProfilePage() {
  const { user, profile, logout } = useAuth();
  const [tab, setTab] = useState<Tab>("watchlist");
  const [watchlistItems, setWatchlistItems] = useState<any[]>([]);
  const [favoriteItems, setFavoriteItems] = useState<any[]>([]);
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const loadData = async () => {
      setLoading(true);
      try {
        const [wl, fav, hist] = await Promise.all([
          getWatchlist(user.uid),
          getFavorites(user.uid),
          getWatchHistory(user.uid, 20),
        ]);

        // Resolve content for each list
        const resolveContent = async (items: any[]) => {
          return Promise.all(items.map(async item => {
            try {
              const content = item.contentType === "movie"
                ? await getMovieById(item.contentId)
                : await getSeriesById(item.contentId);
              return content ? { ...content, contentType: item.contentType, listItemId: item.id } : null;
            } catch { return null; }
          })).then(r => r.filter(Boolean));
        };

        const [wlContent, favContent, histContent] = await Promise.all([
          resolveContent(wl),
          resolveContent(fav),
          resolveContent(hist.map(h => ({ ...h, contentType: h.contentType }))),
        ]);
        setWatchlistItems(wlContent);
        setFavoriteItems(favContent);
        setHistoryItems(histContent);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user]);

  const TABS = [
    { id: "watchlist" as Tab, label: "Watchlist", icon: Bookmark, count: watchlistItems.length },
    { id: "favorites" as Tab, label: "Favorites", icon: Heart, count: favoriteItems.length },
    { id: "history" as Tab, label: "History", icon: History, count: historyItems.length },
  ];

  const currentItems = tab === "watchlist" ? watchlistItems : tab === "favorites" ? favoriteItems : historyItems;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-netflix-black">
        <Navbar />
        <ToastContainer />

        <div className="pt-24 pb-16 max-w-screen-xl mx-auto px-4 sm:px-8">
          {/* Profile Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-10 p-6 bg-netflix-dark-gray rounded-2xl border border-white/5">
            <div className="relative">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-netflix-red flex items-center justify-center text-white font-black text-3xl">
                {profile?.photoURL ? (
                  <Image src={profile.photoURL} alt={profile.displayName || ""} width={80} height={80} className="object-cover" />
                ) : (
                  (profile?.displayName || user?.email || "U")[0].toUpperCase()
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-netflix-red rounded-full flex items-center justify-center cursor-pointer hover:bg-netflix-red-hover transition-colors">
                <Camera className="w-3.5 h-3.5 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white font-heading">{profile?.displayName || "User"}</h1>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs bg-white/5 border border-white/10 text-gray-400 px-2 py-0.5 rounded-full capitalize">{profile?.role?.toLowerCase()}</span>
                <span className="text-xs text-gray-600">Member since {profile ? timeAgo(profile.createdAt) : ""}</span>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 px-4 py-2 rounded-xl transition-all"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-8 border-b border-white/5 pb-0">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center gap-2 px-5 py-3 rounded-t-xl text-sm font-medium transition-all border-b-2",
                  tab === t.id
                    ? "text-white border-netflix-red bg-white/3"
                    : "text-gray-500 border-transparent hover:text-gray-300 hover:bg-white/3"
                )}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
                <span className="bg-white/10 text-xs px-1.5 py-0.5 rounded-full">{t.count}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          {loading ? (
            <ContentRowSkeleton count={6} />
          ) : currentItems.length === 0 ? (
            <div className="text-center py-20">
              {tab === "watchlist" && <Bookmark className="w-16 h-16 text-gray-700 mx-auto mb-4" />}
              {tab === "favorites" && <Heart className="w-16 h-16 text-gray-700 mx-auto mb-4" />}
              {tab === "history" && <History className="w-16 h-16 text-gray-700 mx-auto mb-4" />}
              <p className="text-white font-semibold mb-2">
                {tab === "watchlist" ? "Your watchlist is empty" : tab === "favorites" ? "No favorites yet" : "No watch history"}
              </p>
              <p className="text-gray-500 text-sm">
                {tab === "watchlist" ? "Add movies and shows to watch later" : tab === "favorites" ? "Heart your favorite content" : "Start watching to build your history"}
              </p>
              <Link href="/" className="inline-block mt-4 bg-netflix-red hover:bg-netflix-red-hover text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors">
                Browse Content
              </Link>
            </div>
          ) : (
            <ContentRow
              title={tab === "watchlist" ? "My Watchlist" : tab === "favorites" ? "Favorites" : "Continue Watching"}
              items={currentItems}
            />
          )}
        </div>
        <Footer />
      </div>
    </ProtectedRoute>
  );
}
