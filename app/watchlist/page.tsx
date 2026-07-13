"use client";
import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ContentCard } from "@/components/ContentRow";
import { getWatchlist, getMovieById, getSeriesById } from "@/services/contentService";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/Skeleton";
import { Bookmark, Film, Tv } from "lucide-react";
import Link from "next/link";

export default function WatchlistPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    const loadWatchlist = async () => {
      try {
        const list = await getWatchlist(user.uid);
        const resolved = await Promise.all(
          list.map(async (item) => {
            if (item.contentType === "movie") {
              const m = await getMovieById(item.contentId);
              return m ? { ...m, contentType: "movie" as const } : null;
            } else {
              const s = await getSeriesById(item.contentId);
              return s ? { ...s, contentType: "series" as const } : null;
            }
          })
        );
        setItems(resolved.filter((item): item is any => item !== null));
      } catch (err) {
        console.error("Failed to load watchlist:", err);
      } finally {
        setLoading(false);
      }
    };
    loadWatchlist();
  }, [user, authLoading]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-netflix-black flex flex-col justify-between">
        <Navbar />
        <div className="pt-24 pb-16 max-w-screen-xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="aspect-[2/3] rounded-xl" />)}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-netflix-black flex flex-col justify-between">
      <div>
        <Navbar />
        <div className="pt-24 pb-16 max-w-screen-xl mx-auto px-4 sm:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-black text-white font-heading tracking-tight flex items-center gap-2.5">
              <Bookmark className="w-8 h-8 text-netflix-red fill-netflix-red" /> My Watchlist
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Your personal shelf of movies and shows you've saved to watch later.
            </p>
          </div>

          {!user ? (
            <div className="text-center py-20 text-gray-500 bg-zinc-950/20 border border-dashed border-white/5 rounded-2xl">
              <Bookmark className="w-16 h-16 mx-auto mb-4 text-gray-700" />
              <p className="text-lg font-medium text-white mb-2">Please Sign In</p>
              <p className="text-sm mb-6">You need to be logged in to view your watchlist.</p>
              <Link href="/login" className="bg-netflix-red hover:bg-netflix-red-hover text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors">
                Sign In
              </Link>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
              {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="aspect-[2/3] rounded-xl" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 text-gray-500 bg-zinc-950/20 border border-dashed border-white/5 rounded-2xl">
              <Bookmark className="w-16 h-16 mx-auto mb-4 text-gray-700" />
              <p className="text-lg font-medium text-white mb-1">Your Watchlist is Empty</p>
              <p className="text-sm mb-6">Browse movies or shows and click "Add to List" to save them here.</p>
              <div className="flex justify-center gap-4">
                <Link href="/movies" className="bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-semibold px-5 py-2.5 rounded-lg transition-all flex items-center gap-2">
                  <Film className="w-4 h-4" /> Browse Movies
                </Link>
                <Link href="/series" className="bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-semibold px-5 py-2.5 rounded-lg transition-all flex items-center gap-2">
                  <Tv className="w-4 h-4" /> Browse TV Shows
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-4 gap-y-8">
              {items.map((item) => (
                <ContentCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
