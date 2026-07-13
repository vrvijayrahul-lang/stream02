"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Play, Plus, Heart, Star, Calendar, Globe, Users, BookmarkPlus, ArrowLeft, ChevronDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  getSeriesById,
  getSeasonsBySeriesId,
  getEpisodesBySeasonId,
  addToWatchlist,
  addToFavorites,
  isInWatchlist,
  isInFavorites,
  removeFromWatchlist,
  removeFromFavorites,
} from "@/services/contentService";
import { useAuth } from "@/context/AuthContext";
import { toast, ToastContainer } from "@/components/Toast";
import { Series, Season, Episode } from "@/types/content";
import { getRatingColor } from "@/lib/utils";
import { Skeleton } from "@/components/Skeleton";

export default function SeriesDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [series, setSeries] = useState<Series | null>(null);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<Season | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [episodesLoading, setEpisodesLoading] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [watchlistDocId, setWatchlistDocId] = useState<string | null>(null);
  const [inFavorites, setInFavorites] = useState(false);
  const [favDocId, setFavDocId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Load series & seasons
  useEffect(() => {
    const loadSeriesData = async () => {
      try {
        const s = await getSeriesById(id);
        setSeries(s);
        if (s) {
          const seasonsData = await getSeasonsBySeriesId(id);
          setSeasons(seasonsData);
          if (seasonsData.length > 0) {
            setSelectedSeason(seasonsData[0]);
          }
          
          if (user) {
            const [wl, fav] = await Promise.all([
              isInWatchlist(user.uid, s.id),
              isInFavorites(user.uid, s.id),
            ]);
            setInWatchlist(wl.inWatchlist);
            setWatchlistDocId(wl.docId);
            setInFavorites(fav.inFavorites);
            setFavDocId(fav.docId);
          }
        }
      } catch (err) {
        console.error("Failed to load series:", err);
        toast.error("Failed to load TV Series details.");
      } finally {
        setLoading(false);
      }
    };
    loadSeriesData();
  }, [id, user]);

  // Load episodes when selected season changes
  useEffect(() => {
    if (!selectedSeason) return;
    setEpisodesLoading(true);
    getEpisodesBySeasonId(selectedSeason.id)
      .then((eps) => {
        setEpisodes(eps);
      })
      .catch((err) => {
        console.error("Failed to load episodes:", err);
        toast.error("Failed to load episodes.");
      })
      .finally(() => {
        setEpisodesLoading(false);
      });
  }, [selectedSeason]);

  const toggleWatchlist = async () => {
    if (!user || !series) return;
    setActionLoading(true);
    try {
      if (inWatchlist && watchlistDocId) {
        await removeFromWatchlist(watchlistDocId);
        setInWatchlist(false);
        setWatchlistDocId(null);
        toast.info("Removed from watchlist");
      } else {
        const ref = await addToWatchlist({
          userId: user.uid,
          contentId: series.id,
          contentType: "series",
          addedAt: Date.now(),
        });
        setInWatchlist(true);
        // Extract document ID from reference or fetch list again
        const check = await isInWatchlist(user.uid, series.id);
        setWatchlistDocId(check.docId);
        toast.success("Added to watchlist!");
      }
    } catch {
      toast.error("Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const toggleFavorite = async () => {
    if (!user || !series) return;
    setActionLoading(true);
    try {
      if (inFavorites && favDocId) {
        await removeFromFavorites(favDocId);
        setInFavorites(false);
        setFavDocId(null);
        toast.info("Removed from favorites");
      } else {
        await addToFavorites({
          userId: user.uid,
          contentId: series.id,
          contentType: "series",
          addedAt: Date.now(),
        });
        setInFavorites(true);
        const check = await isInFavorites(user.uid, series.id);
        setFavDocId(check.docId);
        toast.success("Added to favorites!");
      }
    } catch {
      toast.error("Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handlePlayFirst = () => {
    if (episodes.length > 0) {
      router.push(`/watch/series/${id}?episodeId=${episodes[0].id}`);
    } else {
      toast.info("No episodes available to watch yet.");
    }
  };

  return (
    <div className="min-h-screen bg-netflix-black text-white">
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
      ) : !series ? (
        <div className="flex flex-col items-center justify-center min-h-screen">
          <p className="text-white text-xl mb-4">TV Series not found</p>
          <Link href="/series" className="text-netflix-red hover:text-white transition-colors">
            Browse TV Series
          </Link>
        </div>
      ) : (
        <>
          {/* Hero Backdrop */}
          <div className="relative h-[65vh] min-h-[400px] overflow-hidden">
            {series.backdropURL || series.posterURL ? (
              <Image
                src={series.backdropURL || series.posterURL}
                alt={series.title}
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

          {/* Details Section */}
          <div className="max-w-5xl mx-auto px-4 sm:px-8 -mt-64 relative z-10 pb-16">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Poster Column */}
              <div className="w-48 shrink-0 hidden md:block">
                <div className="rounded-2xl overflow-hidden shadow-2xl">
                  {series.posterURL ? (
                    <Image
                      src={series.posterURL}
                      alt={series.title}
                      width={192}
                      height={288}
                      className="w-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-72 bg-zinc-900 flex items-center justify-center rounded-2xl">
                      <Play className="w-12 h-12 text-gray-700" />
                    </div>
                  )}
                </div>
              </div>

              {/* Text & Actions Column */}
              <div className="flex-1">
                <h1 className="text-4xl sm:text-5xl font-black text-white font-heading leading-tight mb-3">
                  {series.title}
                </h1>

                <div className="flex flex-wrap items-center gap-3 mb-6 text-sm">
                  <span className={`font-bold text-lg ${getRatingColor(series.rating)}`}>
                    <Star className="inline w-4 h-4 fill-current -mt-0.5 mr-1" />
                    {series.rating.toFixed(1)}
                  </span>
                  <span className="text-gray-400">{series.releaseYear}</span>
                  <span className="border border-white/20 text-gray-300 px-2 py-0.5 rounded">
                    {series.totalSeasons} {series.totalSeasons === 1 ? "Season" : "Seasons"}
                  </span>
                  <span className="text-gray-400 uppercase">{series.language}</span>
                  <span className="text-xs bg-netflix-red/20 text-netflix-red font-semibold px-2 py-0.5 rounded capitalize">
                    {series.status}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 mb-6">
                  <button
                    onClick={handlePlayFirst}
                    className="flex items-center gap-2 bg-white text-black font-bold px-8 py-3 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <Play className="w-5 h-5 fill-black" /> Play Episode 1
                  </button>

                  {user ? (
                    <>
                      <button
                        onClick={toggleWatchlist}
                        disabled={actionLoading}
                        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all border ${
                          inWatchlist
                            ? "bg-white/20 border-white/30 text-white"
                            : "bg-white/10 border-white/10 text-white hover:bg-white/20"
                        }`}
                      >
                        <BookmarkPlus className="w-5 h-5" />
                        {inWatchlist ? "In Watchlist" : "Watchlist"}
                      </button>
                      <button
                        onClick={toggleFavorite}
                        disabled={actionLoading}
                        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all border ${
                          inFavorites
                            ? "bg-red-500/20 border-red-500/30 text-netflix-red"
                            : "bg-white/10 border-white/10 text-white hover:bg-white/20"
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${inFavorites ? "fill-netflix-red" : ""}`} />
                        {inFavorites ? "Favorited" : "Favorite"}
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      className="flex items-center gap-2 bg-white/10 border border-white/10 text-white px-5 py-3 rounded-xl font-semibold hover:bg-white/20 transition-all"
                    >
                      <Plus className="w-5 h-5" /> Add to List
                    </Link>
                  )}
                </div>

                <p className="text-gray-300 text-base leading-relaxed mb-6">
                  {series.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {series.creator && (
                    <div className="flex items-start gap-3">
                      <Users className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">Creator</p>
                        <p className="text-white text-sm">{series.creator}</p>
                      </div>
                    </div>
                  )}
                  {series.cast && series.cast.length > 0 && (
                    <div className="flex items-start gap-3">
                      <Users className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">Cast</p>
                        <p className="text-white text-sm">{series.cast.slice(0, 5).join(", ")}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Globe className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">Language</p>
                      <p className="text-white text-sm capitalize">{series.language}</p>
                    </div>
                  </div>
                  {series.genres && series.genres.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Genres</p>
                      <div className="flex flex-wrap gap-2">
                        {series.genres.map((g) => (
                          <span
                            key={g}
                            className="text-xs bg-white/5 border border-white/10 text-gray-300 px-3 py-1 rounded-full"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Seasons & Episodes Tabs Section */}
            <div className="mt-16 border-t border-white/5 pt-12">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <h2 className="text-2xl font-bold font-heading">Episodes</h2>

                {/* Season dropdown selector */}
                {seasons.length > 0 && (
                  <div className="relative">
                    <select
                      value={selectedSeason?.id || ""}
                      onChange={(e) => {
                        const target = seasons.find((s) => s.id === e.target.value);
                        if (target) setSelectedSeason(target);
                      }}
                      className="appearance-none bg-zinc-900 border border-white/10 text-white font-medium px-5 py-3 pr-10 rounded-xl focus:outline-none cursor-pointer text-sm w-48"
                    >
                      {seasons.map((s) => (
                        <option key={s.id} value={s.id}>
                          Season {s.seasonNumber}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                )}
              </div>

              {episodesLoading ? (
                <div className="space-y-4">
                  {Array(3)
                    .fill(0)
                    .map((_, i) => (
                      <Skeleton key={i} className="h-28 rounded-xl w-full" />
                    ))}
                </div>
              ) : episodes.length === 0 ? (
                <div className="text-center py-16 text-gray-500 bg-zinc-950/20 border border-dashed border-white/5 rounded-2xl">
                  <Play className="w-12 h-12 mx-auto mb-3 text-gray-700" />
                  <p className="text-base font-medium text-white mb-1">No Episodes Listed</p>
                  <p className="text-sm">Episodes for this season haven't been added yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {episodes.map((ep) => (
                    <div
                      key={ep.id}
                      className="bg-zinc-950 border border-white/5 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 hover:border-white/10 hover:bg-zinc-900/40 transition-all group"
                    >
                      {/* Episode Thumbnail */}
                      <div className="relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-zinc-900 shrink-0">
                        {ep.thumbnailURL ? (
                          <img
                            src={ep.thumbnailURL}
                            alt={ep.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Play className="w-8 h-8 text-gray-600" />
                          </div>
                        )}
                        <Link
                          href={`/watch/series/${id}?episodeId=${ep.id}`}
                          className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <div className="bg-white text-black p-2.5 rounded-full shadow-lg">
                            <Play className="w-4 h-4 fill-black" />
                          </div>
                        </Link>
                      </div>

                      {/* Episode Info */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-netflix-red text-sm font-bold">
                              E{ep.episodeNumber}
                            </span>
                            <h3 className="text-white font-bold text-base truncate group-hover:text-netflix-red transition-colors">
                              {ep.title}
                            </h3>
                            <span className="text-gray-500 text-xs font-mono ml-auto shrink-0">
                              {ep.duration} min
                            </span>
                          </div>
                          <p className="text-gray-400 text-sm line-clamp-2 leading-relaxed">
                            {ep.description || "No description available for this episode."}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center gap-4">
                          <Link
                            href={`/watch/series/${id}?episodeId=${ep.id}`}
                            className="text-xs bg-white/5 border border-white/10 hover:bg-netflix-red hover:border-netflix-red hover:text-white text-gray-300 font-semibold px-4 py-1.5 rounded-lg transition-all"
                          >
                            Watch Episode
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
      <Footer />
    </div>
  );
}
