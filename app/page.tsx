"use client";
import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroBanner from "@/components/HeroBanner";
import { ContentRow } from "@/components/ContentRow";
import { HeroSkeleton, ContentRowSkeleton } from "@/components/Skeleton";
import { getFeaturedMovies, getFeaturedSeries, getTrendingMovies, getTrendingSeries, getMovies, getAllSeries } from "@/services/contentService";
import { Movie, Series } from "@/types/content";
import { useAuth } from "@/context/AuthContext";
import { getWatchHistory } from "@/services/contentService";
import Link from "next/link";
import { Play } from "lucide-react";

export default function HomePage() {
  const { user } = useAuth();
  const [featuredItems, setFeaturedItems] = useState<(Movie | Series)[]>([]);
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [trendingSeries, setTrendingSeries] = useState<Series[]>([]);
  const [recentMovies, setRecentMovies] = useState<Movie[]>([]);
  const [recentSeries, setRecentSeries] = useState<Series[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [featuredM, featuredS, trendM, trendS, recM, recS] = await Promise.all([
          getFeaturedMovies(),
          getFeaturedSeries(),
          getTrendingMovies(10),
          getTrendingSeries(10),
          getMovies(12),
          getAllSeries(12),
        ]);
        
        // Combine featured content
        const featured = [
          ...featuredM.map(m => ({ ...m, contentType: "movie" as const })),
          ...featuredS.map(s => ({ ...s, contentType: "series" as const })),
        ].slice(0, 5);

        setFeaturedItems(featured.length > 0 ? featured : [...trendM.slice(0, 3).map(m => ({ ...m, contentType: "movie" as const })), ...trendS.slice(0, 2).map(s => ({ ...s, contentType: "series" as const }))]);
        setTrendingMovies(trendM);
        setTrendingSeries(trendS);
        setRecentMovies(recM);
        setRecentSeries(recS);
      } catch (err) {
        console.error("Error loading homepage:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className="min-h-screen bg-netflix-black">
      <Navbar />

      {loading ? (
        <>
          <HeroSkeleton />
          <div className="pt-8 space-y-10">
            <ContentRowSkeleton />
            <ContentRowSkeleton />
            <ContentRowSkeleton />
          </div>
        </>
      ) : (
        <>
          <HeroBanner items={featuredItems} />
          
          <div className="relative z-10 -mt-20 space-y-10 pb-16">
            {trendingMovies.length > 0 && (
              <ContentRow
                title="🔥 Trending Movies"
                items={trendingMovies.map(m => ({ ...m, contentType: "movie" as const }))}
                viewAllHref="/movies"
              />
            )}
            {trendingSeries.length > 0 && (
              <ContentRow
                title="📺 Popular TV Shows"
                items={trendingSeries.map(s => ({ ...s, contentType: "series" as const }))}
                viewAllHref="/series"
              />
            )}
            {recentMovies.length > 0 && (
              <ContentRow
                title="🎬 Recently Added Movies"
                items={recentMovies.map(m => ({ ...m, contentType: "movie" as const }))}
                viewAllHref="/movies"
              />
            )}
            {recentSeries.length > 0 && (
              <ContentRow
                title="📡 New TV Series"
                items={recentSeries.map(s => ({ ...s, contentType: "series" as const }))}
                viewAllHref="/series"
              />
            )}

            {/* Empty state if no content */}
            {!trendingMovies.length && !trendingSeries.length && !recentMovies.length && (
              <div className="flex flex-col items-center justify-center py-32 px-8 text-center">
                <div className="text-6xl mb-6">🎬</div>
                <h2 className="text-2xl font-bold text-white font-heading mb-3">No Content Yet</h2>
                <p className="text-gray-400 mb-8 max-w-md">The streaming library is empty. Add movies and series from the Admin Dashboard to get started.</p>
                <Link href="/admin" className="bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold px-6 py-3 rounded-xl transition-colors flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  Go to Admin Dashboard
                </Link>
              </div>
            )}
          </div>
        </>
      )}

      <Footer />
    </div>
  );
}
