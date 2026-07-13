"use client";
import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { PlusCircle, Edit, Trash2, Film, Search, Star, TrendingUp, Eye } from "lucide-react";
import { getMovies, deleteMovie } from "@/services/contentService";
import { Movie } from "@/types/content";
import { toast } from "@/components/Toast";
import { Skeleton } from "@/components/Skeleton";
import { formatDuration } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadMovies = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMovies(100);
      setMovies(data);
    } catch {
      toast.error("Failed to load movies.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadMovies(); }, [loadMovies]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This action cannot be undone.`)) return;
    setDeleting(id);
    try {
      await deleteMovie(id);
      setMovies(prev => prev.filter(m => m.id !== id));
      toast.success(`"${title}" deleted successfully.`);
    } catch {
      toast.error("Failed to delete movie.");
    } finally {
      setDeleting(null);
    }
  };

  const filtered = movies.filter(m => m.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">Movies</h1>
          <p className="text-gray-500 mt-1">{movies.length} movies in library</p>
        </div>
        <Link
          href="/admin/movies/add"
          className="flex items-center gap-2 bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold px-5 py-2.5 rounded-xl transition-colors self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" /> Add Movie
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search movies..."
          className="w-full bg-zinc-950 border border-white/10 text-white text-sm rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600"
        />
      </div>

      {/* Table */}
      <div className="bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <Film className="w-16 h-16 text-gray-700 mb-4" />
            <p className="text-white font-semibold text-lg mb-2">{search ? "No results found" : "No movies yet"}</p>
            <p className="text-gray-500 text-sm mb-6">{search ? "Try a different search term" : "Start by adding your first movie to the library."}</p>
            {!search && (
              <Link href="/admin/movies/add" className="flex items-center gap-2 bg-netflix-red hover:bg-netflix-red-hover text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors">
                <PlusCircle className="w-4 h-4" /> Add First Movie
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Movie</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4 hidden md:table-cell">Duration</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4 hidden lg:table-cell">Rating</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4 hidden md:table-cell">Status</th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((movie) => (
                  <tr key={movie.id} className="border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-14 rounded-lg overflow-hidden bg-zinc-900 shrink-0">
                          {movie.posterURL ? (
                            <Image src={movie.posterURL} alt={movie.title} width={40} height={56} className="object-cover w-full h-full" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Film className="w-4 h-4 text-gray-700" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-white font-medium text-sm">{movie.title}</p>
                          <p className="text-gray-500 text-xs">{movie.releaseYear} · {movie.language?.toUpperCase()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell text-gray-400 text-sm">{formatDuration(movie.duration || 0)}</td>
                    <td className="px-6 py-4 hidden lg:table-cell">
                      <span className="flex items-center gap-1 text-yellow-400 text-sm font-medium">
                        <Star className="w-3.5 h-3.5 fill-yellow-400" />
                        {movie.rating?.toFixed(1) || "—"}
                      </span>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="flex flex-col gap-1">
                        {movie.isFeatured && <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full w-fit">Featured</span>}
                        {movie.isTrending && <span className="text-xs bg-netflix-red/10 text-netflix-red border border-netflix-red/20 px-2 py-0.5 rounded-full w-fit">Trending</span>}
                        {!movie.isFeatured && !movie.isTrending && <span className="text-xs bg-white/5 text-gray-400 px-2 py-0.5 rounded-full w-fit">Normal</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/movies/${movie.id}/edit`}
                          className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(movie.id, movie.title)}
                          disabled={deleting === movie.id}
                          className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all disabled:opacity-50"
                        >
                          {deleting === movie.id ? (
                            <span className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin block" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
