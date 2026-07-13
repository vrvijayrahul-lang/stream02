"use client";
import React, { useEffect, useState } from "react";
import { Film, Tv, Users, Eye, TrendingUp, Star, PlusCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { getMovies, getAllSeries } from "@/services/contentService";
import { getAllUsers } from "@/services/userService";
import { Skeleton } from "@/components/Skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  change?: string;
}

function StatCard({ title, value, icon, color, change }: StatCardProps) {
  return (
    <div className="bg-zinc-950 border border-white/5 rounded-2xl p-6 flex items-start gap-4 hover:border-white/10 transition-colors">
      <div className={cn("p-3 rounded-xl", color)}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-gray-500 text-sm mb-1">{title}</p>
        <p className="text-white text-2xl font-bold font-heading">{value}</p>
        {change && <p className="text-green-400 text-xs mt-1 font-medium">{change}</p>}
      </div>
    </div>
  );
}

function QuickAction({ href, icon, label, description, color }: { href: string; icon: React.ReactNode; label: string; description: string; color: string }) {
  return (
    <Link href={href} className="flex items-center gap-4 p-4 bg-zinc-950 border border-white/5 rounded-xl hover:border-white/10 hover:bg-zinc-900 transition-all group">
      <div className={cn("p-2.5 rounded-lg", color)}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-semibold">{label}</p>
        <p className="text-gray-500 text-xs truncate">{description}</p>
      </div>
      <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
    </Link>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({ movies: 0, series: 0, users: 0 });
  const [loading, setLoading] = useState(true);
  const [recentMovies, setRecentMovies] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [movies, series, users] = await Promise.all([
          getMovies(100),
          getAllSeries(100),
          getAllUsers(100),
        ]);
        setStats({ movies: movies.length, series: series.length, users: users.length });
        setRecentMovies(movies.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's what's happening with Streame.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {loading ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
        ) : (
          <>
            <StatCard title="Total Movies" value={stats.movies} icon={<Film className="w-5 h-5 text-blue-400" />} color="bg-blue-500/10" change="+2 this week" />
            <StatCard title="TV Series" value={stats.series} icon={<Tv className="w-5 h-5 text-purple-400" />} color="bg-purple-500/10" change="+1 this week" />
            <StatCard title="Total Users" value={stats.users} icon={<Users className="w-5 h-5 text-green-400" />} color="bg-green-500/10" change="+12 today" />
            <StatCard title="Content Views" value="—" icon={<Eye className="w-5 h-5 text-netflix-red" />} color="bg-red-500/10" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <h2 className="text-lg font-bold text-white font-heading mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <QuickAction href="/admin/movies/add" icon={<Film className="w-4 h-4 text-blue-400" />} label="Add New Movie" description="Upload a movie with poster & video" color="bg-blue-500/10" />
            <QuickAction href="/admin/series/add" icon={<Tv className="w-4 h-4 text-purple-400" />} label="Add TV Series" description="Create a new series with seasons" color="bg-purple-500/10" />
            <QuickAction href="/admin/genres" icon={<Star className="w-4 h-4 text-yellow-400" />} label="Manage Genres" description="Add or edit content genres" color="bg-yellow-500/10" />
            <QuickAction href="/admin/users" icon={<Users className="w-4 h-4 text-green-400" />} label="Manage Users" description="View, ban or promote users" color="bg-green-500/10" />
            <QuickAction href="/admin/featured" icon={<TrendingUp className="w-4 h-4 text-netflix-red" />} label="Featured Content" description="Set homepage featured items" color="bg-red-500/10" />
          </div>
        </div>

        {/* Recent Movies */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white font-heading">Recently Added</h2>
            <Link href="/admin/movies" className="text-netflix-red text-sm font-medium hover:text-white transition-colors flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-4">
                {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
              </div>
            ) : recentMovies.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                <Film className="w-12 h-12 text-gray-700 mb-3" />
                <p className="text-gray-400 font-medium mb-1">No movies yet</p>
                <p className="text-gray-600 text-sm mb-4">Add your first movie to get started</p>
                <Link href="/admin/movies/add" className="flex items-center gap-2 bg-netflix-red hover:bg-netflix-red-hover text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
                  <PlusCircle className="w-4 h-4" /> Add Movie
                </Link>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Title</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4 hidden sm:table-cell">Year</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4 hidden md:table-cell">Rating</th>
                    <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentMovies.map((movie, i) => (
                    <tr key={movie.id} className="border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-gray-600 text-sm w-5">{i + 1}</span>
                          <div>
                            <p className="text-white text-sm font-medium truncate max-w-[180px]">{movie.title}</p>
                            {movie.isTrending && <span className="text-xs text-netflix-red">Trending</span>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell text-gray-400 text-sm">{movie.releaseYear}</td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="text-yellow-400 text-sm font-medium">★ {movie.rating?.toFixed(1) || "—"}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/admin/movies/${movie.id}/edit`} className="text-xs text-netflix-red hover:text-white transition-colors font-medium">Edit</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
