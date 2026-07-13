"use client";
import React, { useEffect, useRef, useState, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Settings, Volume2, VolumeX, Maximize, Minimize, Play, Pause, RotateCcw, RotateCw, FastForward } from "lucide-react";
import { getSeriesById, getEpisodeById, getEpisodesBySeasonId, upsertWatchHistory } from "@/services/contentService";
import { useAuth } from "@/context/AuthContext";
import { Series, Episode } from "@/types/content";

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function WatchSeriesContent() {
  const { id: seriesId } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const episodeId = searchParams.get("episodeId");
  const router = useRouter();
  const { user } = useAuth();

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [series, setSeries] = useState<Series | null>(null);
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [allEpisodesInSeason, setAllEpisodesInSeason] = useState<Episode[]>([]);
  const [nextEpisode, setNextEpisode] = useState<Episode | null>(null);

  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  // Load series & episode
  useEffect(() => {
    if (!seriesId || !episodeId) return;
    setLoading(true);
    
    Promise.all([
      getSeriesById(seriesId),
      getEpisodeById(episodeId)
    ]).then(([seriesData, epData]) => {
      setSeries(seriesData);
      setEpisode(epData);
      
      if (epData) {
        // Load all episodes of this season to find the next episode
        getEpisodesBySeasonId(epData.seasonId).then((seasonEps) => {
          setAllEpisodesInSeason(seasonEps);
          
          // Find next episode in sequence
          const next = seasonEps.find(e => e.episodeNumber === epData.episodeNumber + 1);
          setNextEpisode(next || null);
        });
      }
      setLoading(false);
    }).catch(err => {
      console.error("Error loading watch page data:", err);
      setLoading(false);
    });
  }, [seriesId, episodeId]);

  const resetControlsTimer = () => {
    clearTimeout(controlsTimerRef.current);
    setShowControls(true);
    controlsTimerRef.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 3000);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
      setPlaying(false);
    } else {
      videoRef.current.play();
      setPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !muted;
    setMuted(!muted);
  };

  const handleVolumeChange = (v: number) => {
    if (!videoRef.current) return;
    videoRef.current.volume = v;
    setVolume(v);
    setMuted(v === 0);
  };

  const handleSeek = (v: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = v;
    setCurrentTime(v);
  };

  const skip = (secs: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.min(duration, Math.max(0, videoRef.current.currentTime + secs));
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  // Sync fullscreen state if user exits via ESC
  useEffect(() => {
    const handleFSChange = () => {
      setFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFSChange);
    return () => document.removeEventListener("fullscreenchange", handleFSChange);
  }, []);

  // Save watch history every 30s
  useEffect(() => {
    if (!user || !episode || !playing) return;
    const interval = setInterval(() => {
      upsertWatchHistory({
        userId: user.uid,
        contentId: episode.id,
        contentType: "episode",
        seriesId: series?.id,
        progress: duration > 0 ? (currentTime / duration) * 100 : 0,
        watchedAt: Date.now(),
        duration,
        currentTime,
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [user, episode, series, playing, currentTime, duration]);

  // Autoplay next episode or show next episode overlay when current ends
  const handleEnded = () => {
    setPlaying(false);
    if (nextEpisode) {
      router.push(`/watch/series/${seriesId}?episodeId=${nextEpisode.id}`);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-netflix-red border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!series || !episode || !episode.videoURL) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center gap-6 text-center px-6">
        <div className="text-6xl">📺</div>
        <h2 className="text-white text-2xl font-bold font-heading">Episode Not Available</h2>
        <p className="text-gray-400 max-w-md">
          No video source has been configured for this episode. Please contact the admin.
        </p>
        <Link
          href={`/series/${seriesId}`}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Show Details
        </Link>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-black overflow-hidden select-none"
      onMouseMove={resetControlsTimer}
      onClick={resetControlsTimer}
    >
      <video
        ref={videoRef}
        src={episode.videoURL}
        className="w-full h-full object-contain cursor-pointer"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={handleEnded}
        onClick={togglePlay}
      />

      {/* Controls Overlay */}
      <div
        className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-300 ${
          showControls ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Top Bar */}
        <div className="bg-gradient-to-b from-black/90 to-transparent p-4 sm:p-6 flex items-center gap-4">
          <Link
            href={`/series/${seriesId}`}
            className="p-2 text-white/80 hover:text-white transition-colors rounded-xl hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <p className="text-white font-bold text-sm sm:text-base font-heading">
              {series.title}
            </p>
            <p className="text-gray-400 text-xs">
              Season {episode.seasonNumber} • Episode {episode.episodeNumber} : {episode.title}
            </p>
          </div>
        </div>

        {/* Center Play/Pause button */}
        <div className="flex items-center justify-center flex-1" onClick={togglePlay}>
          <div className="w-20 h-20 bg-black/40 hover:bg-black/60 border border-white/10 backdrop-blur-sm rounded-full flex items-center justify-center cursor-pointer transition-all scale-100 hover:scale-105 active:scale-95">
            {playing ? (
              <Pause className="w-10 h-10 text-white fill-white" />
            ) : (
              <Play className="w-10 h-10 text-white fill-white translate-x-0.5" />
            )}
          </div>
        </div>

        {/* Bottom controls */}
        <div className="bg-gradient-to-t from-black/95 to-transparent px-4 sm:px-6 pb-6 pt-20">
          {/* Progress bar */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-white text-xs font-mono w-12 text-right">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.5}
              value={currentTime}
              onChange={(e) => handleSeek(+e.target.value)}
              className="flex-1 h-1.5 bg-white/20 hover:bg-white/30 rounded-full accent-netflix-red cursor-pointer transition-all"
              style={{ accentColor: "#e50914" }}
            />
            <span className="text-white text-xs font-mono w-12">
              {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={togglePlay}
                className="text-white p-2 hover:bg-white/10 rounded-lg transition-all"
              >
                {playing ? (
                  <Pause className="w-5 h-5 fill-white" />
                ) : (
                  <Play className="w-5 h-5 fill-white" />
                )}
              </button>
              <button
                onClick={() => skip(-10)}
                className="text-white p-2 hover:bg-white/10 rounded-lg transition-all"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => skip(10)}
                className="text-white p-2 hover:bg-white/10 rounded-lg transition-all"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  className="text-white p-2 hover:bg-white/10 rounded-lg transition-all"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="w-5 h-5" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(+e.target.value)}
                  className="w-20 h-1.5 hidden sm:block accent-netflix-red cursor-pointer"
                  style={{ accentColor: "#e50914" }}
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              {nextEpisode && (
                <button
                  onClick={() =>
                    router.push(`/watch/series/${seriesId}?episodeId=${nextEpisode.id}`)
                  }
                  className="flex items-center gap-2 bg-white/10 hover:bg-white border border-white/20 hover:border-white text-white hover:text-black font-semibold text-xs sm:text-sm px-4 py-2 rounded-xl transition-all mr-4"
                >
                  Next Episode <FastForward className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={toggleFullscreen}
                className="text-white p-2 hover:bg-white/10 rounded-lg transition-all"
              >
                {fullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WatchSeriesPage() {
  return (
    <Suspense fallback={
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-netflix-red border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <WatchSeriesContent />
    </Suspense>
  );
}
