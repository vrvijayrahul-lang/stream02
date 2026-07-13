"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, X, Tv, Loader2 } from "lucide-react";
import Link from "next/link";
import { addSeries } from "@/services/contentService";
import { uploadFile } from "@/services/storageService";
import { getGenres, getCategories } from "@/services/contentService";
import { Genre, Category } from "@/types/content";
import { toast, ToastContainer } from "@/components/Toast";
import { slugify } from "@/lib/utils";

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
      <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
      <div className="border-2 border-dashed border-white/10 hover:border-netflix-red/50 rounded-xl p-4 transition-colors">
        {preview ? (
          <div className="flex items-center gap-3">
            <div className="w-16 h-12 rounded-lg overflow-hidden bg-zinc-900 shrink-0">
              {preview.match(/\.(jpg|jpeg|png|webp|gif)$/i) ? (
                <img src={preview} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Tv className="w-5 h-5 text-green-400" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-green-400 text-xs font-medium">✓ Uploaded</p>
              <p className="text-gray-500 text-xs truncate">{preview.slice(0, 60)}...</p>
            </div>
            <label className="cursor-pointer text-xs text-netflix-red hover:text-white transition-colors">
              Replace
              <input type="file" accept={accept} onChange={handleChange} className="hidden" />
            </label>
          </div>
        ) : uploading ? (
          <div className="flex flex-col items-center gap-2 py-2">
            <Loader2 className="w-6 h-6 text-netflix-red animate-spin" />
            <div className="w-full bg-white/10 rounded-full h-1.5">
              <div className="bg-netflix-red h-1.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-gray-400 text-xs">{progress}%</p>
          </div>
        ) : (
          <label className="flex flex-col items-center gap-2 cursor-pointer py-2">
            <Upload className="w-6 h-6 text-gray-500" />
            <p className="text-gray-400 text-sm">Click to upload {label.toLowerCase()}</p>
            <p className="text-gray-600 text-xs">{accept.split(",").join(", ")}</p>
            <input type="file" accept={accept} onChange={handleChange} className="hidden" />
          </label>
        )}
      </div>
    </div>
  );
}

export default function AddSeriesPage() {
  const router = useRouter();
  const [genres, setGenres] = useState<Genre[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    releaseYear: new Date().getFullYear(),
    rating: 7,
    language: "en",
    creator: "",
    cast: "",
    totalSeasons: 1,
    status: "ongoing" as "ongoing" | "completed" | "cancelled",
    isFeatured: false,
    isTrending: false,
    selectedGenres: [] as string[],
    selectedCategories: [] as string[],
    posterURL: "",
    backdropURL: "",
    trailerURL: "",
  });

  useEffect(() => {
    getGenres().then(setGenres);
    getCategories().then(setCategories);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.posterURL || !form.backdropURL) {
      toast.error("Title, description, poster, and backdrop are required.");
      return;
    }

    setSubmitting(true);
    try {
      const castArray = form.cast ? form.cast.split(",").map((c) => c.trim()) : [];
      const timestamp = Date.now();
      await addSeries({
        title: form.title,
        slug: slugify(form.title),
        description: form.description,
        releaseYear: +form.releaseYear,
        rating: +form.rating,
        language: form.language,
        creator: form.creator,
        cast: castArray,
        totalSeasons: +form.totalSeasons,
        status: form.status,
        isFeatured: form.isFeatured,
        isTrending: form.isTrending,
        genres: form.selectedGenres,
        categories: form.selectedCategories,
        posterURL: form.posterURL,
        backdropURL: form.backdropURL,
        trailerURL: form.trailerURL,
        viewCount: 0,
        createdAt: timestamp,
        updatedAt: timestamp,
      });

      toast.success("TV Series added successfully!");
      setTimeout(() => {
        router.push("/admin/series");
      }, 1500);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save TV Series.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleGenre = (genreName: string) => {
    setForm((prev) => ({
      ...prev,
      selectedGenres: prev.selectedGenres.includes(genreName)
        ? prev.selectedGenres.filter((g) => g !== genreName)
        : [...prev.selectedGenres, genreName],
    }));
  };

  const toggleCategory = (categoryName: string) => {
    setForm((prev) => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(categoryName)
        ? prev.selectedCategories.filter((c) => c !== categoryName)
        : [...prev.selectedCategories, categoryName],
    }));
  };

  return (
    <div className="max-w-4xl mx-auto pb-16">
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
            Add TV Series
          </h1>
          <p className="text-gray-500 mt-1">Create a new TV show in the catalog.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-zinc-950 border border-white/5 rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Stranger Things"
              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
            <textarea
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              placeholder="Series synopsis..."
              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Release Year */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Release Year
              </label>
              <input
                type="number"
                required
                value={form.releaseYear}
                onChange={(e) => setForm({ ...form, releaseYear: +e.target.value })}
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-netflix-red transition-colors"
              />
            </div>

            {/* Total Seasons */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Initial Seasons Count
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.totalSeasons}
                onChange={(e) => setForm({ ...form, totalSeasons: +e.target.value })}
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-netflix-red transition-colors"
              />
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Rating (0-10)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                required
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: +e.target.value })}
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-netflix-red transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
              <input
                type="text"
                required
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                placeholder="en, es, fr..."
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600"
              />
            </div>

            {/* Creator */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Creator</label>
              <input
                type="text"
                value={form.creator}
                onChange={(e) => setForm({ ...form, creator: e.target.value })}
                placeholder="Show creator..."
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-netflix-red transition-colors"
              >
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Cast */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Cast (comma separated)
            </label>
            <input
              type="text"
              value={form.cast}
              onChange={(e) => setForm({ ...form, cast: e.target.value })}
              placeholder="Winona Ryder, David Harbour, Millie Bobby Brown"
              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600"
            />
          </div>

          {/* Checkboxes */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="w-4 h-4 rounded border-white/10 text-netflix-red focus:ring-0 focus:ring-offset-0 bg-zinc-900"
              />
              Featured Content
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isTrending}
                onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                className="w-4 h-4 rounded border-white/10 text-netflix-red focus:ring-0 focus:ring-offset-0 bg-zinc-900"
              />
              Trending Content
            </label>
          </div>
        </div>

        {/* Media uploads */}
        <div className="bg-zinc-950 border border-white/5 rounded-2xl p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <FileUploadField
            label="Poster Image (2:3)"
            accept="image/*"
            preview={form.posterURL}
            onUpload={(url) => setForm({ ...form, posterURL: url })}
            uploadPath="posters"
          />
          <FileUploadField
            label="Backdrop Image (16:9)"
            accept="image/*"
            preview={form.backdropURL}
            onUpload={(url) => setForm({ ...form, backdropURL: url })}
            uploadPath="backdrops"
          />
        </div>

        {/* Genres & Categories selection */}
        <div className="bg-zinc-950 border border-white/5 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Genres</label>
            <div className="flex flex-wrap gap-2">
              {genres.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  onClick={() => toggleGenre(g.name)}
                  className={`text-xs font-semibold px-4 py-2 rounded-full border transition-all ${
                    form.selectedGenres.includes(g.name)
                      ? "bg-netflix-red/20 text-netflix-red border-netflix-red/40"
                      : "bg-zinc-900 border-white/5 text-gray-400 hover:text-white"
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Categories</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => toggleCategory(c.name)}
                  className={`text-xs font-semibold px-4 py-2 rounded-full border transition-all ${
                    form.selectedCategories.includes(c.name)
                      ? "bg-netflix-red/20 text-netflix-red border-netflix-red/40"
                      : "bg-zinc-900 border-white/5 text-gray-400 hover:text-white"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-4">
          <Link
            href="/admin/series"
            className="px-6 py-3 border border-white/10 rounded-xl hover:bg-white/5 text-sm font-semibold transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 bg-netflix-red hover:bg-netflix-red-hover text-white text-sm font-bold px-8 py-3 rounded-xl transition-all disabled:opacity-50"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Series
          </button>
        </div>
      </form>
    </div>
  );
}
