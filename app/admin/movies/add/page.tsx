"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, X, Film, Loader2 } from "lucide-react";
import Link from "next/link";
import { addMovie } from "@/services/contentService";
import { uploadFile } from "@/services/storageService";
import { getGenres, getCategories } from "@/services/contentService";
import { Genre, Category } from "@/types/content";
import { toast } from "@/components/Toast";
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
                  <Film className="w-5 h-5 text-green-400" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-green-400 text-xs font-medium truncate">✓ Uploaded</p>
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

export default function AddMoviePage() {
  const router = useRouter();
  const [genres, setGenres] = useState<Genre[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", releaseYear: new Date().getFullYear(),
    duration: 0, rating: 7, language: "en",
    director: "", cast: "",
    isFeatured: false, isTrending: false,
    selectedGenres: [] as string[],
    selectedCategories: [] as string[],
    posterURL: "", backdropURL: "", trailerURL: "", videoURL: "",
  });

  useEffect(() => {
    Promise.all([getGenres(), getCategories()]).then(([g, c]) => {
      setGenres(g);
      setCategories(c);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Title is required."); return; }
    setSubmitting(true);
    try {
      await addMovie({
        title: form.title,
        slug: slugify(form.title),
        description: form.description,
        releaseYear: form.releaseYear,
        duration: form.duration,
        rating: form.rating,
        language: form.language,
        director: form.director,
        cast: form.cast.split(",").map(s => s.trim()).filter(Boolean),
        isFeatured: form.isFeatured,
        isTrending: form.isTrending,
        genres: form.selectedGenres,
        categories: form.selectedCategories,
        posterURL: form.posterURL,
        backdropURL: form.backdropURL,
        trailerURL: form.trailerURL,
        videoURL: form.videoURL,
        viewCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      toast.success("Movie added successfully!");
      router.push("/admin/movies");
    } catch {
      toast.error("Failed to add movie.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleGenre = (id: string) => setForm(f => ({
    ...f, selectedGenres: f.selectedGenres.includes(id) ? f.selectedGenres.filter(g => g !== id) : [...f.selectedGenres, id]
  }));

  const toggleCategory = (id: string) => setForm(f => ({
    ...f, selectedCategories: f.selectedCategories.includes(id) ? f.selectedCategories.filter(c => c !== id) : [...f.selectedCategories, id]
  }));

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/movies" className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">Add Movie</h1>
          <p className="text-gray-500 text-sm mt-0.5">Fill in the details to add a new movie</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <section className="bg-zinc-950 border border-white/5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white font-heading mb-5 flex items-center gap-2">
            <Film className="w-5 h-5 text-netflix-red" /> Basic Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">Title *</label>
              <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Movie title" required
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={4} placeholder="Movie synopsis..."
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600 text-sm resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Release Year</label>
              <input type="number" value={form.releaseYear} onChange={e => setForm(f => ({ ...f, releaseYear: +e.target.value }))} min={1900} max={2030}
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Duration (minutes)</label>
              <input type="number" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))} min={0}
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Rating (0–10)</label>
              <input type="number" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: +e.target.value }))} min={0} max={10} step={0.1}
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
              <select value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors text-sm">
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="hi">Hindi</option>
                <option value="ja">Japanese</option>
                <option value="ko">Korean</option>
                <option value="zh">Chinese</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Director</label>
              <input type="text" value={form.director} onChange={e => setForm(f => ({ ...f, director: e.target.value }))} placeholder="Director name"
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Cast (comma-separated)</label>
              <input type="text" value={form.cast} onChange={e => setForm(f => ({ ...f, cast: e.target.value }))} placeholder="Actor 1, Actor 2, ..."
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600 text-sm" />
            </div>
          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-4 mt-5 pt-5 border-t border-white/5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isFeatured} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} className="w-4 h-4 rounded accent-netflix-red" />
              <span className="text-sm text-gray-300">Featured on Homepage</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isTrending} onChange={e => setForm(f => ({ ...f, isTrending: e.target.checked }))} className="w-4 h-4 rounded accent-netflix-red" />
              <span className="text-sm text-gray-300">Mark as Trending</span>
            </label>
          </div>
        </section>

        {/* Genres & Categories */}
        <section className="bg-zinc-950 border border-white/5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white font-heading mb-5">Genres & Categories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Genres</label>
              {genres.length === 0 ? (
                <p className="text-gray-600 text-sm">No genres yet. <Link href="/admin/genres" className="text-netflix-red hover:text-white">Add genres first</Link></p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {genres.map(g => (
                    <button key={g.id} type="button" onClick={() => toggleGenre(g.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${form.selectedGenres.includes(g.id) ? "bg-netflix-red text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}>
                      {g.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Categories</label>
              {categories.length === 0 ? (
                <p className="text-gray-600 text-sm">No categories yet. <Link href="/admin/categories" className="text-netflix-red hover:text-white">Add categories first</Link></p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {categories.map(c => (
                    <button key={c.id} type="button" onClick={() => toggleCategory(c.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${form.selectedCategories.includes(c.id) ? "bg-blue-500 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}>
                      {c.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Media */}
        <section className="bg-zinc-950 border border-white/5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white font-heading mb-5">Media & Files</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FileUploadField label="Poster" accept="image/*" preview={form.posterURL} onUpload={url => setForm(f => ({ ...f, posterURL: url }))} uploadPath="posters" />
            <FileUploadField label="Backdrop" accept="image/*" preview={form.backdropURL} onUpload={url => setForm(f => ({ ...f, backdropURL: url }))} uploadPath="backdrops" />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Trailer URL</label>
              <input type="url" value={form.trailerURL} onChange={e => setForm(f => ({ ...f, trailerURL: e.target.value }))} placeholder="https://youtube.com/watch?v=..."
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Video URL</label>
              <input type="url" value={form.videoURL} onChange={e => setForm(f => ({ ...f, videoURL: e.target.value }))} placeholder="https://..."
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600 text-sm" />
              <p className="text-gray-600 text-xs mt-1">Paste external video URL or upload via Firebase Storage</p>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Link href="/admin/movies" className="px-6 py-3 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all font-medium text-sm">Cancel</Link>
          <button type="submit" disabled={submitting}
            className="flex items-center gap-2 bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold px-8 py-3 rounded-xl transition-colors disabled:opacity-50">
            {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Add Movie"}
          </button>
        </div>
      </form>
    </div>
  );
}
