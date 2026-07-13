"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getMovieById, updateMovie } from "@/services/contentService";
import { getGenres, getCategories } from "@/services/contentService";
import { uploadFile } from "@/services/storageService";
import { Movie } from "@/types/content";
import { Genre, Category } from "@/types/content";
import { toast } from "@/components/Toast";
import { ArrowLeft, Film, Loader2, Upload } from "lucide-react";
import Link from "next/link";
import { slugify } from "@/lib/utils";

function FileUploadField({ label, accept, preview, onUpload, uploadPath }: any) {
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, uploadPath, setProgress);
      onUpload(url);
      toast.success(`${label} uploaded!`);
    } catch { toast.error("Upload failed."); }
    finally { setUploading(false); }
  };
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
      <div className="border-2 border-dashed border-white/10 hover:border-netflix-red/50 rounded-xl p-4 transition-colors">
        {preview ? (
          <div className="flex items-center gap-3">
            {preview.match(/\.(jpg|jpeg|png|webp)$/i) && <img src={preview} alt="" className="w-16 h-12 rounded-lg object-cover" />}
            <p className="text-green-400 text-xs flex-1 truncate">✓ {preview.slice(0, 50)}...</p>
            <label className="cursor-pointer text-xs text-netflix-red"><span>Replace</span><input type="file" accept={accept} onChange={handleChange} className="hidden" /></label>
          </div>
        ) : uploading ? (
          <div className="flex flex-col items-center gap-2 py-2">
            <Loader2 className="w-6 h-6 text-netflix-red animate-spin" />
            <div className="w-full bg-white/10 rounded-full h-1.5"><div className="bg-netflix-red h-1.5 rounded-full" style={{ width: `${progress}%` }} /></div>
          </div>
        ) : (
          <label className="flex flex-col items-center gap-2 cursor-pointer py-2">
            <Upload className="w-6 h-6 text-gray-500" />
            <p className="text-gray-400 text-sm">Upload {label}</p>
            <input type="file" accept={accept} onChange={handleChange} className="hidden" />
          </label>
        )}
      </div>
    </div>
  );
}

export default function EditMoviePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    Promise.all([getMovieById(id), getGenres(), getCategories()]).then(([m, g, c]) => {
      if (!m) { toast.error("Movie not found."); router.push("/admin/movies"); return; }
      setMovie(m);
      setGenres(g);
      setCategories(c);
      setForm({
        title: m.title, description: m.description, releaseYear: m.releaseYear,
        duration: m.duration, rating: m.rating, language: m.language || "en",
        director: m.director || "", cast: (m.cast || []).join(", "),
        isFeatured: m.isFeatured, isTrending: m.isTrending,
        selectedGenres: m.genres || [],
        selectedCategories: m.categories || [],
        posterURL: m.posterURL, backdropURL: m.backdropURL,
        trailerURL: m.trailerURL || "", videoURL: m.videoURL || "",
      });
      setLoading(false);
    });
  }, [id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateMovie(id, {
        title: form.title, slug: slugify(form.title), description: form.description,
        releaseYear: form.releaseYear, duration: form.duration, rating: form.rating,
        language: form.language, director: form.director,
        cast: form.cast.split(",").map((s: string) => s.trim()).filter(Boolean),
        isFeatured: form.isFeatured, isTrending: form.isTrending,
        genres: form.selectedGenres, categories: form.selectedCategories,
        posterURL: form.posterURL, backdropURL: form.backdropURL,
        trailerURL: form.trailerURL, videoURL: form.videoURL,
      });
      toast.success("Movie updated!");
      router.push("/admin/movies");
    } catch { toast.error("Failed to update movie."); }
    finally { setSubmitting(false); }
  };

  const toggleGenre = (id: string) => setForm((f: any) => ({ ...f, selectedGenres: f.selectedGenres.includes(id) ? f.selectedGenres.filter((g: string) => g !== id) : [...f.selectedGenres, id] }));
  const toggleCategory = (id: string) => setForm((f: any) => ({ ...f, selectedCategories: f.selectedCategories.includes(id) ? f.selectedCategories.filter((c: string) => c !== id) : [...f.selectedCategories, id] }));

  if (loading) return <div className="flex items-center justify-center py-32"><div className="w-8 h-8 border-4 border-netflix-red border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/movies" className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white font-heading">Edit Movie</h1>
          <p className="text-gray-500 text-sm mt-0.5">{movie?.title}</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-zinc-950 border border-white/5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white font-heading mb-5 flex items-center gap-2"><Film className="w-5 h-5 text-netflix-red" /> Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">Title *</label>
              <input type="text" value={form.title} onChange={e => setForm((f: any) => ({ ...f, title: e.target.value }))} required
                className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
              <textarea value={form.description} onChange={e => setForm((f: any) => ({ ...f, description: e.target.value }))} rows={4} className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors text-sm resize-none" />
            </div>
            {[["releaseYear","Release Year","number"],["duration","Duration (min)","number"],["rating","Rating (0-10)","number"],["language","Language","text"],["director","Director","text"],["cast","Cast (comma-sep)","text"]].map(([key, lbl, type]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-300 mb-2">{lbl}</label>
                <input type={type} value={form[key]} onChange={e => setForm((f: any) => ({ ...f, [key]: type === "number" ? +e.target.value : e.target.value }))}
                  className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors text-sm" />
              </div>
            ))}
          </div>
          <div className="flex gap-4 mt-5 pt-5 border-t border-white/5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isFeatured} onChange={e => setForm((f: any) => ({ ...f, isFeatured: e.target.checked }))} className="w-4 h-4 accent-netflix-red" />
              <span className="text-sm text-gray-300">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isTrending} onChange={e => setForm((f: any) => ({ ...f, isTrending: e.target.checked }))} className="w-4 h-4 accent-netflix-red" />
              <span className="text-sm text-gray-300">Trending</span>
            </label>
          </div>
        </section>
        <section className="bg-zinc-950 border border-white/5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white font-heading mb-5">Genres & Categories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Genres</label>
              <div className="flex flex-wrap gap-2">
                {genres.map(g => (
                  <button key={g.id} type="button" onClick={() => toggleGenre(g.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${form.selectedGenres?.includes(g.id) ? "bg-netflix-red text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}>
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Categories</label>
              <div className="flex flex-wrap gap-2">
                {categories.map(c => (
                  <button key={c.id} type="button" onClick={() => toggleCategory(c.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${form.selectedCategories?.includes(c.id) ? "bg-blue-500 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}>
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="bg-zinc-950 border border-white/5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white font-heading mb-5">Media</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FileUploadField label="Poster" accept="image/*" preview={form.posterURL} onUpload={(url: string) => setForm((f: any) => ({ ...f, posterURL: url }))} uploadPath="posters" />
            <FileUploadField label="Backdrop" accept="image/*" preview={form.backdropURL} onUpload={(url: string) => setForm((f: any) => ({ ...f, backdropURL: url }))} uploadPath="backdrops" />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Trailer URL</label>
              <input type="url" value={form.trailerURL} onChange={e => setForm((f: any) => ({ ...f, trailerURL: e.target.value }))} className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Video URL</label>
              <input type="url" value={form.videoURL} onChange={e => setForm((f: any) => ({ ...f, videoURL: e.target.value }))} className="w-full bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-netflix-red transition-colors text-sm" />
            </div>
          </div>
        </section>
        <div className="flex items-center justify-end gap-3">
          <Link href="/admin/movies" className="px-6 py-3 text-gray-400 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-medium transition-all">Cancel</Link>
          <button type="submit" disabled={submitting} className="flex items-center gap-2 bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold px-8 py-3 rounded-xl transition-colors disabled:opacity-50">
            {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
