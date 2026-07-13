"use client";
import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ContentRow } from "@/components/ContentRow";
import { searchContent } from "@/services/contentService";
import { useSearchParams } from "next/navigation";
import { Search, Filter } from "lucide-react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/Skeleton";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const router = useRouter();
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState(query);
  const [filter, setFilter] = useState<"all" | "movie" | "series">("all");

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    searchContent(query).then(r => {
      setResults(r);
      setLoading(false);
    });
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) router.push(`/search?q=${encodeURIComponent(inputValue.trim())}`);
  };

  const filtered = filter === "all" ? results : results.filter(r => r.contentType === filter);
  const movies = filtered.filter(r => r.contentType === "movie");
  const series = filtered.filter(r => r.contentType === "series");

  return (
    <div className="min-h-screen bg-netflix-black">
      <Navbar />
      <div className="pt-24 pb-16 max-w-screen-xl mx-auto px-4 sm:px-8">
        <h1 className="text-2xl font-bold text-white font-heading mb-6">
          {query ? `Search results for "${query}"` : "Search"}
        </h1>

        <form onSubmit={handleSearch} className="relative mb-8 max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Search titles, people, genres..."
            className="w-full bg-zinc-900 border border-white/10 text-white rounded-2xl px-6 py-4 pl-12 focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600"
          />
        </form>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-8">
          {(["all", "movie", "series"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all capitalize ${filter === f ? "bg-netflix-red text-white" : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"}`}>
              {f === "all" ? "All" : f === "movie" ? "Movies" : "TV Series"}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {Array(12).fill(0).map((_, i) => <Skeleton key={i} className="aspect-[2/3] rounded-xl" />)}
          </div>
        ) : !query ? (
          <div className="text-center py-20 text-gray-500">
            <Search className="w-16 h-16 mx-auto mb-4 text-gray-700" />
            <p className="text-lg">Start typing to search movies and TV shows</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg mb-2">No results found for "{query}"</p>
            <p className="text-sm text-gray-600">Try different keywords or browse our catalog</p>
          </div>
        ) : (
          <div className="space-y-10">
            {movies.length > 0 && (
              <ContentRow title={`Movies (${movies.length})`} items={movies} />
            )}
            {series.length > 0 && (
              <ContentRow title={`TV Series (${series.length})`} items={series} />
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
