"use client";
import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ContentCard } from "@/components/ContentRow";
import { getMovies, getGenres } from "@/services/contentService";
import { Movie, Genre } from "@/types/content";
import { Skeleton } from "@/components/Skeleton";
import { Film, Filter } from "lucide-react";

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "rating" | "title">("newest");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [moviesData, genresData] = await Promise.all([
          getMovies(100),
          getGenres(),
        ]);
        setMovies(moviesData);
        setGenres(genresData);
      } catch (err) {
        console.error("Error loading movies:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Filter movies by genre
  const filteredMovies = movies.filter((movie) => {
    if (selectedGenre === "all") return true;
    return movie.genres.some(
      (g) => g.toLowerCase() === selectedGenre.toLowerCase()
    );
  });

  // Sort movies
  const sortedMovies = [...filteredMovies].sort((a, b) => {
    if (sortBy === "newest") {
      return b.releaseYear - a.releaseYear;
    }
    if (sortBy === "rating") {
      return b.rating - a.rating;
    }
    if (sortBy === "title") {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  return (
    <div className="min-h-screen bg-netflix-black flex flex-col justify-between">
      <div>
        <Navbar />
        <div className="pt-24 pb-16 max-w-screen-xl mx-auto px-4 sm:px-8">
          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-black text-white font-heading tracking-tight flex items-center gap-2">
                <Film className="w-8 h-8 text-netflix-red" /> Movies
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Explore our catalog of films, blockbusters, and documentaries.
              </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
              {/* Genre Filter */}
              <div className="flex items-center bg-zinc-900 border border-white/10 rounded-xl px-3 py-2">
                <Filter className="w-4 h-4 text-gray-500 mr-2" />
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="bg-transparent text-sm text-white focus:outline-none cursor-pointer pr-4"
                >
                  <option value="all" className="bg-zinc-900 text-white">All Genres</option>
                  {genres.map((g) => (
                    <option key={g.id} value={g.name} className="bg-zinc-900 text-white">
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div className="flex items-center bg-zinc-900 border border-white/10 rounded-xl px-3 py-2">
                <span className="text-gray-500 text-sm mr-2">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-sm text-white focus:outline-none cursor-pointer pr-4"
                >
                  <option value="newest" className="bg-zinc-900 text-white">Newest</option>
                  <option value="rating" className="bg-zinc-900 text-white">Top Rated</option>
                  <option value="title" className="bg-zinc-900 text-white">A-Z</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
              {Array(12)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
                ))}
            </div>
          ) : sortedMovies.length === 0 ? (
            <div className="text-center py-20 text-gray-500 border border-dashed border-white/5 rounded-2xl bg-zinc-950/20">
              <Film className="w-16 h-16 mx-auto mb-4 text-gray-700" />
              <p className="text-lg font-medium text-white mb-1">No Movies Found</p>
              <p className="text-sm">Try changing your genre filter or check back later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-4 gap-y-8">
              {sortedMovies.map((movie) => (
                <ContentCard
                  key={movie.id}
                  item={{ ...movie, contentType: "movie" }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
