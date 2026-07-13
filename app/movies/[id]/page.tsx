"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Play, Plus, Heart, Star, Clock, Globe, Users, BookmarkPlus, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getMovieById } from "@/services/contentService";
import { addToWatchlist, addToFavorites, isInWatchlist, isInFavorites, removeFromWatchlist, removeFromFavorites } from "@/services/contentService";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/Toast";
import { ToastContainer } from "@/components/Toast";
import { Movie } from "@/types/content";
import { formatDuration, getRatingColor } from "@/lib/utils";
import { Skeleton } from "@/components/Skeleton";

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [watchlistDocId, setWatchlistDocId] = useState<string | null>(null);
  const [inFavorites, setInFavorites] = useState(false);
  const [favDocId, setFavDocId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const m = await getMovieById(id);
        setMovie(m);
        if (user && m) {
          const [wl, fav] = await Promise.all([
            isInWatchlist(user.uid, m.id),
            isInFavorites(user.uid, m.id),
          ]);
          setInWatchlist(wl.inWatchlist);
          setWatchlistDocId(wl.docId);
          setInFavorites(fav.inFavorites);
          setFavDocId(fav.docId);
        }
      } catch { toast.error("Failed to load movie."); }
      finally { setLoading(false); }
    };
    load();
  }, [id, user]);

  const toggleWatchlist = async () => {
    if (!user || !movie) return;
    setActionLoading(true);
    try {
      if (inWatchlist && watchlistDocId) {
        await removeFromWatchlist(watchlistDocId);
        setInWatchlist(false);
        setWatchlistDocId(null);
        toast.info("Removed from watchlist");
      } else {
        const ref = await addToWatchlist({ userId: user.uid, contentId: movie.id, contentType: "movie", addedAt: Date.now() });
        setInWatchlist(true);
        toast.success("Added to watchlist!");
      }
    } catch { toast.error("Action failed."); }
    finally { setActionLoading(false); }
  };

  const toggleFavorite = async () => {
    if (!user || !movie) return;
    setActionLoading(true);
    try {
      if (inFavorites && favDocId) {
        await removeFromFavorites(favDocId);
        setInFavorites(false);
        setFavDocId(null);
        toast.info("Removed from favorites");
      } else {
        await addToFavorites({ userId: user.uid, contentId: movie.id, contentType: "movie", addedAt: Date.now() });
        setInFavorites(true);
        toast.success("Added to favorites!");
      }
    } catch { toast.error("Action failed."); }
    finally { setActionLoading(false); }
  };

  return (
    <div className="min-h-screen bg-netflix-black">
      <Navbar />
      <ToastContainer />

      {loading ? (
        <div className="pt-16">
          <Skeleton className="h-[60vh] w-full" />
          <div className="max-w-5xl mx-auto px-6 pt-8 space-y-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      ) : !movie ? (
        <div className="flex flex-col items-center justify-center min-h-screen">
          <p className="text-white text-xl mb-4">Movie not found</p>
          <Link href="/movies" className="text-netflix-red hover:text-white transition-colors">Browse Movies</Link>
        </div>
      ) : (
        <>
          {/* Hero */}
          <div className="relative h-[65vh] min-h-[400px] overflow-hidden">
            {movie.backdropURL || movie.posterURL ? (
              <Image
                src={movie.backdropURL || movie.posterURL}
                alt={movie.title}
                fill
                priority
                className="object-cover object-top"
                sizes="100vw"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-netflix-black" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-netflix-black/95 via-netflix-black/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-transparent to-transparent" />
          </div>

          {/* Content */}
          <div className="max-w-5xl mx-auto px-4 sm:px-8 -mt-64 relative z-10 pb-16">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Poster */}
              <div className="w-48 shrink-0 hidden md:block">
                <div className="rounded-2xl overflow-hidden shadow-2xl">
                  {movie.posterURL ? (
                    <Image src={movie.posterURL} alt={movie.title} width={192} height={288} className="w-full object-cover" />
                  ) : (
                    <div className="w-full h-72 bg-zinc-900 flex items-center justify-center rounded-2xl">
                      <Play className="w-12 h-12 text-gray-700" />
                    </div>
                  )}
                </div>
              </div>

              {/* Details */}
              <div className="flex-1">
                <h1 className="text-4xl sm:text-5xl font-black text-white font-heading leading-tight mb-3">{movie.title}</h1>

                <div className="flex flex-wrap items-center gap-3 mb-6 text-sm">
                  <span className={`font-bold text-lg ${getRatingColor(movie.rating)}`}>
                    <Star className="inline w-4 h-4 fill-current -mt-0.5 mr-1" />
                    {movie.rating.toFixed(1)}
                  </span>
                  <span className="text-gray-400">{movie.releaseYear}</span>
                  <span className="border border-white/20 text-gray-300 px-2 py-0.5 rounded">{formatDuration(movie.duration)}</span>
                  <span className="text-gray-400 uppercase">{movie.language}</span>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-3 mb-6">
                  <Link
                    href={movie.videoURL ? `/watch/movie/${movie.id}` : "#"}
                    className="flex items-center gap-2 bg-white text-black font-bold px-8 py-3 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <Play className="w-5 h-5 fill-black" /> Play
                  </Link>
                  {user ? (
                    <>
                      <button
                        onClick={toggleWatchlist}
                        disabled={actionLoading}
                        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all border ${inWatchlist ? "bg-white/20 border-white/30 text-white" : "bg-white/10 border-white/10 text-white hover:bg-white/20"}`}
                      >
                        <BookmarkPlus className="w-5 h-5" />
                        {inWatchlist ? "In Watchlist" : "Watchlist"}
                      </button>
                      <button
                        onClick={toggleFavorite}
                        disabled={actionLoading}
                        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all border ${inFavorites ? "bg-red-500/20 border-red-500/30 text-netflix-red" : "bg-white/10 border-white/10 text-white hover:bg-white/20"}`}
                      >
                        <Heart className={`w-5 h-5 ${inFavorites ? "fill-netflix-red" : ""}`} />
                        {inFavorites ? "Favorited" : "Favorite"}
                      </button>
                    </>
                  ) : (
                    <Link href="/login" className="flex items-center gap-2 bg-white/10 border border-white/10 text-white px-5 py-3 rounded-xl font-semibold hover:bg-white/20 transition-all">
                      <Plus className="w-5 h-5" /> Add to List
                    </Link>
                  )}
                </div>

                <p className="text-gray-300 text-base leading-relaxed mb-6">{movie.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {movie.director && (
                    <div className="flex items-start gap-3">
                      <Users className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">Director</p>
                        <p className="text-white text-sm">{movie.director}</p>
                      </div>
                    </div>
                  )}
                  {movie.cast && movie.cast.length > 0 && (
                    <div className="flex items-start gap-3">
                      <Users className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">Cast</p>
                        <p className="text-white text-sm">{movie.cast.slice(0, 5).join(", ")}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Globe className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">Language</p>
                      <p className="text-white text-sm capitalize">{movie.language}</p>
                    </div>
                  </div>
                  {movie.genres && movie.genres.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Genres</p>
                      <div className="flex flex-wrap gap-2">
                        {movie.genres.map(g => (
                          <span key={g} className="text-xs bg-white/5 border border-white/10 text-gray-300 px-3 py-1 rounded-full">{g}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      <Footer />
    </div>
  );
}
