"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, Video, Image as ImageIcon, Loader2, Save, Tv, Layers } from "lucide-react";
import Link from "next/link";
import {
  getSeriesById,
  getSeasonsBySeriesId,
  addSeason,
  deleteSeason,
  getEpisodesBySeasonId,
  addEpisode,
  deleteEpisode,
  updateSeason,
} from "@/services/contentService";
import { uploadFile } from "@/services/storageService";
import { Series, Season, Episode } from "@/types/content";
import { toast, ToastContainer } from "@/components/Toast";
import { Skeleton } from "@/components/Skeleton";

interface FileUploadFieldProps {
  label: string;
  accept: string;
  preview?: string;
  onUpload: (url: string) => void;
  uploadPath: "posters" | "backdrops" | "trailers" | "videos" | "subtitles";
}

function FileUploadField({ label, accept, preview, onUpload, uploadPath }: FileUploadFieldProps) {
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    try {
      const url = await uploadFile(file, uploadPath, setProgress);
      onUpload(url);
      toast.success(`${label} uploaded!`);
    } catch {
      toast.error(`Failed to upload ${label}.`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-400 mb-1.5">{label}</label>
      <div className="border border-dashed border-white/10 hover:border-netflix-red/50 rounded-xl p-3 bg-zinc-900/50 transition-colors">
        {preview ? (
          <div className="flex items-center gap-2">
            <div className="w-12 h-9 rounded overflow-hidden bg-black shrink-0">
              {preview.match(/\.(jpg|jpeg|png|webp|gif)$/i) ? (
                <img src={preview} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Video className="w-4 h-4 text-green-400" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-green-400 text-xs font-semibold">✓ Uploaded</p>
            </div>
            <label className="cursor-pointer text-xs text-netflix-red hover:text-white transition-colors">
              Replace
              <input type="file" accept={accept} onChange={handleChange} className="hidden" />
            </label>
          </div>
        ) : uploading ? (
          <div className="flex flex-col items-center gap-1.5 py-1">
            <Loader2 className="w-4 h-4 text-netflix-red animate-spin" />
            <div className="w-full bg-white/10 rounded-full h-1">
              <div className="bg-netflix-red h-1 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-gray-400 text-[10px]">{progress}%</p>
          </div>
        ) : (
          <label className="flex flex-col items-center gap-1 cursor-pointer py-1 text-center">
            <Plus className="w-4 h-4 text-gray-500" />
            <p className="text-gray-400 text-xs">Upload file</p>
            <input type="file" accept={accept} onChange={handleChange} className="hidden" />
          </label>
        )}
      </div>
    </div>
  );
}

export default function AdminSeasonsEpisodesPage() {
  const { id: seriesId } = useParams<{ id: string }>();
  const router = useRouter();

  const [series, setSeries] = useState<Series | null>(null);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<Season | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);

  const [loading, setLoading] = useState(true);
  const [episodesLoading, setEpisodesLoading] = useState(false);
  const [showAddSeason, setShowAddSeason] = useState(false);
  const [showAddEpisode, setShowAddEpisode] = useState(false);

  // Form states
  const [seasonForm, setSeasonForm] = useState({
    title: "",
    seasonNumber: 1,
    releaseYear: new Date().getFullYear(),
  });
  const [episodeForm, setEpisodeForm] = useState({
    title: "",
    episodeNumber: 1,
    description: "",
    duration: 45,
    thumbnailURL: "",
    videoURL: "",
  });

  const [savingSeason, setSavingSeason] = useState(false);
  const [savingEpisode, setSavingEpisode] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const seriesData = await getSeriesById(seriesId);
      setSeries(seriesData);
      if (seriesData) {
        const seasonsData = await getSeasonsBySeriesId(seriesId);
        setSeasons(seasonsData);
        if (seasonsData.length > 0) {
          setSelectedSeason(seasonsData[0]);
        }
      }
    } catch {
      toast.error("Failed to load seasons.");
    } finally {
      setLoading(false);
    }
  }, [seriesId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Load episodes of selected season
  useEffect(() => {
    if (!selectedSeason) return;
    setEpisodesLoading(true);
    getEpisodesBySeasonId(selectedSeason.id)
      .then(setEpisodes)
      .catch(() => toast.error("Failed to load episodes."))
      .finally(() => setEpisodesLoading(false));
  }, [selectedSeason]);

  const handleAddSeasonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!series) return;
    setSavingSeason(true);
    try {
      await addSeason({
        seriesId,
        title: seasonForm.title || `Season ${seasonForm.seasonNumber}`,
        seasonNumber: +seasonForm.seasonNumber,
        releaseYear: +seasonForm.releaseYear,
        episodeCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      toast.success("Season added successfully!");
      setShowAddSeason(false);
      
      // Reload seasons list
      const seasonsData = await getSeasonsBySeriesId(seriesId);
      setSeasons(seasonsData);
      
      // Select the newly added season
      const newlyAdded = seasonsData.find(s => s.seasonNumber === +seasonForm.seasonNumber);
      if (newlyAdded) setSelectedSeason(newlyAdded);
    } catch {
      toast.error("Failed to create season.");
    } finally {
      setSavingSeason(false);
    }
  };

  const handleAddEpisodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSeason || !series) return;
    if (!episodeForm.title || !episodeForm.videoURL) {
      toast.error("Title and video file are required.");
      return;
    }

    setSavingEpisode(true);
    try {
      await addEpisode({
        seriesId,
        seasonId: selectedSeason.id,
        title: episodeForm.title,
        episodeNumber: +episodeForm.episodeNumber,
        seasonNumber: selectedSeason.seasonNumber,
        description: episodeForm.description,
        duration: +episodeForm.duration,
        thumbnailURL: episodeForm.thumbnailURL,
        videoURL: episodeForm.videoURL,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      // Update season's episode count
      await updateSeason(selectedSeason.id, {
        episodeCount: episodes.length + 1,
      });

      toast.success("Episode added successfully!");
      setShowAddEpisode(false);
      setEpisodeForm({
        title: "",
        episodeNumber: episodes.length + 2,
        description: "",
        duration: 45,
        thumbnailURL: "",
        videoURL: "",
      });

      // Reload episodes
      const eps = await getEpisodesBySeasonId(selectedSeason.id);
      setEpisodes(eps);
    } catch {
      toast.error("Failed to create episode.");
    } finally {
      setSavingEpisode(false);
    }
  };

  const handleDeleteSeason = async (season: Season) => {
    if (!confirm(`Delete "${season.title}"? This will not delete episodes database documents but will detach them from the interface.`)) return;
    try {
      await deleteSeason(season.id);
      toast.success("Season deleted.");
      const seasonsData = await getSeasonsBySeriesId(seriesId);
      setSeasons(seasonsData);
      if (seasonsData.length > 0) setSelectedSeason(seasonsData[0]);
      else setSelectedSeason(null);
    } catch {
      toast.error("Failed to delete season.");
    }
  };

  const handleDeleteEpisode = async (epId: string, epNum: number) => {
    if (!confirm("Are you sure you want to delete this episode?")) return;
    try {
      await deleteEpisode(epId);
      if (selectedSeason) {
        await updateSeason(selectedSeason.id, {
          episodeCount: Math.max(0, episodes.length - 1),
        });
      }
      toast.success("Episode deleted.");
      // Reload episodes
      if (selectedSeason) {
        const eps = await getEpisodesBySeasonId(selectedSeason.id);
        setEpisodes(eps);
      }
    } catch {
      toast.error("Failed to delete episode.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-16">
      <ToastContainer />
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/admin/series"
          className="p-2 bg-zinc-950 border border-white/5 rounded-xl hover:bg-zinc-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
            {series?.title || "TV Series"}
          </h1>
          <p className="text-gray-500 mt-1">Manage Seasons & Episodes</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      ) : !series ? (
        <div className="text-center py-20 bg-zinc-950 rounded-2xl">
          <p className="text-white mb-4">TV Series not found</p>
          <Link href="/admin/series" className="text-netflix-red hover:underline">
            Back to series list
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Seasons Sidebar Column */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-zinc-950 border border-white/5 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                <span className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-netflix-red" /> Seasons
                </span>
                <button
                  onClick={() => {
                    setSeasonForm({
                      title: `Season ${seasons.length + 1}`,
                      seasonNumber: seasons.length + 1,
                      releaseYear: new Date().getFullYear(),
                    });
                    setShowAddSeason(true);
                  }}
                  className="p-1 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                  title="Add Season"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {seasons.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-xs">No seasons added yet.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {seasons.map((s) => (
                    <div
                      key={s.id}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all group ${
                        selectedSeason?.id === s.id
                          ? "bg-netflix-red/10 text-netflix-red border border-netflix-red/20"
                          : "text-gray-400 hover:text-white hover:bg-white/5 cursor-pointer border border-transparent"
                      }`}
                      onClick={() => setSelectedSeason(s)}
                    >
                      <span>Season {s.seasonNumber}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSeason(s);
                        }}
                        className="text-gray-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Season Modal Overlay Inline */}
            {showAddSeason && (
              <form
                onSubmit={handleAddSeasonSubmit}
                className="bg-zinc-950 border border-white/10 rounded-2xl p-4 space-y-4"
              >
                <h3 className="text-white font-bold text-sm">Add New Season</h3>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Season Number</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={seasonForm.seasonNumber}
                    onChange={(e) => setSeasonForm({ ...seasonForm, seasonNumber: +e.target.value })}
                    className="w-full bg-zinc-900 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-netflix-red"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Title (Optional)</label>
                  <input
                    type="text"
                    value={seasonForm.title}
                    onChange={(e) => setSeasonForm({ ...seasonForm, title: e.target.value })}
                    placeholder="e.g. Season 1"
                    className="w-full bg-zinc-900 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-netflix-red"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Release Year</label>
                  <input
                    type="number"
                    required
                    value={seasonForm.releaseYear}
                    onChange={(e) => setSeasonForm({ ...seasonForm, releaseYear: +e.target.value })}
                    className="w-full bg-zinc-900 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-netflix-red"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAddSeason(false)}
                    className="px-3 py-1.5 border border-white/5 rounded-lg hover:bg-white/5 text-[10px] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingSeason}
                    className="bg-netflix-red text-white hover:bg-netflix-red-hover px-4 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1"
                  >
                    {savingSeason && <Loader2 className="w-3 h-3 animate-spin" />}
                    Create
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Episodes List & Editor Column */}
          <div className="lg:col-span-3">
            {selectedSeason ? (
              <div className="bg-zinc-950 border border-white/5 rounded-2xl p-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-white/5">
                  <div>
                    <h2 className="text-white font-bold text-lg">{selectedSeason.title}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Released {selectedSeason.releaseYear} • {episodes.length} episodes listed
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setEpisodeForm({
                        title: "",
                        episodeNumber: episodes.length + 1,
                        description: "",
                        duration: 45,
                        thumbnailURL: "",
                        videoURL: "",
                      });
                      setShowAddEpisode(!showAddEpisode);
                    }}
                    className="flex items-center gap-1 bg-netflix-red hover:bg-netflix-red-hover text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {showAddEpisode ? "Hide Form" : "Add Episode"}
                  </button>
                </div>

                {/* Add Episode Form Inline */}
                {showAddEpisode && (
                  <form
                    onSubmit={handleAddEpisodeSubmit}
                    className="border border-white/10 bg-zinc-900/20 rounded-2xl p-4 sm:p-6 space-y-4"
                  >
                    <h3 className="text-white font-bold text-sm mb-2">New Episode details</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Ep Title */}
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-gray-400 mb-1">Episode Title</label>
                        <input
                          type="text"
                          required
                          value={episodeForm.title}
                          onChange={(e) => setEpisodeForm({ ...episodeForm, title: e.target.value })}
                          placeholder="e.g. Chapter One: The Vanishing of Will Byers"
                          className="w-full bg-zinc-900 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-netflix-red"
                        />
                      </div>
                      {/* Ep Number */}
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Episode Number</label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={episodeForm.episodeNumber}
                          onChange={(e) => setEpisodeForm({ ...episodeForm, episodeNumber: +e.target.value })}
                          className="w-full bg-zinc-900 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-netflix-red"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Description */}
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-gray-400 mb-1">Synopsis</label>
                        <textarea
                          value={episodeForm.description}
                          onChange={(e) => setEpisodeForm({ ...episodeForm, description: e.target.value })}
                          rows={3}
                          placeholder="Episode synopsis..."
                          className="w-full bg-zinc-900 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-netflix-red"
                        />
                      </div>
                      {/* Duration */}
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Duration (minutes)</label>
                        <input
                          type="number"
                          required
                          value={episodeForm.duration}
                          onChange={(e) => setEpisodeForm({ ...episodeForm, duration: +e.target.value })}
                          className="w-full bg-zinc-900 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-netflix-red"
                        />
                      </div>
                    </div>

                    {/* File Upload Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <FileUploadField
                        label="Thumbnail Image (16:9)"
                        accept="image/*"
                        preview={episodeForm.thumbnailURL}
                        onUpload={(url) => setEpisodeForm({ ...episodeForm, thumbnailURL: url })}
                        uploadPath="posters"
                      />
                      <FileUploadField
                        label="Episode Video File (mp4/m3u8)"
                        accept="video/*,.m3u8"
                        preview={episodeForm.videoURL}
                        onUpload={(url) => setEpisodeForm({ ...episodeForm, videoURL: url })}
                        uploadPath="videos"
                      />
                    </div>

                    <div className="flex gap-2 justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddEpisode(false)}
                        className="px-4 py-2 border border-white/5 rounded-xl hover:bg-white/5 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingEpisode}
                        className="bg-netflix-red text-white hover:bg-netflix-red-hover px-6 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                      >
                        {savingEpisode && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        Save Episode
                      </button>
                    </div>
                  </form>
                )}

                {/* Episodes List */}
                {episodesLoading ? (
                  <div className="space-y-3">
                    {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
                  </div>
                ) : episodes.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 bg-zinc-950/40 border border-dashed border-white/5 rounded-2xl">
                    <Video className="w-12 h-12 mx-auto mb-3 text-gray-700" />
                    <p className="text-sm font-semibold text-white mb-1">No Episodes Added</p>
                    <p className="text-xs">Click "Add Episode" above to populate this season.</p>
                  </div>
                ) : (
                  <div className="border border-white/5 rounded-2xl overflow-hidden bg-zinc-950/20">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-white/5 bg-zinc-900/10">
                          <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 w-16">Ep</th>
                          <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">Title</th>
                          <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Duration</th>
                          <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {episodes.map((ep) => (
                          <tr key={ep.id} className="border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors">
                            <td className="px-4 py-3 text-netflix-red font-bold text-sm">
                              {ep.episodeNumber}
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-white text-sm font-semibold truncate max-w-[200px] sm:max-w-md">{ep.title}</p>
                              {ep.videoURL && <span className="text-[10px] text-gray-500 block truncate max-w-[200px]">{ep.videoURL}</span>}
                            </td>
                            <td className="px-4 py-3 hidden sm:table-cell text-gray-400 text-sm">
                              {ep.duration} mins
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => handleDeleteEpisode(ep.id, ep.episodeNumber)}
                                className="p-1 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-zinc-950 border border-white/5 rounded-2xl p-16 text-center text-gray-500 flex flex-col items-center justify-center">
                <Tv className="w-16 h-16 text-gray-700 mb-4" />
                <h2 className="text-white text-lg font-bold font-heading mb-1">Select a Season</h2>
                <p className="text-sm max-w-xs mb-6">Create or select a season in the sidebar to start managing episodes.</p>
                <button
                  onClick={() => setShowAddSeason(true)}
                  className="bg-netflix-red text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-netflix-red-hover transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Create Season
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
