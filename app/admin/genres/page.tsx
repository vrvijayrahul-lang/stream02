"use client";
import React, { useEffect, useState, useCallback } from "react";
import { getGenres, addGenre, updateGenre, deleteGenre } from "@/services/contentService";
import { Genre } from "@/types/content";
import { toast } from "@/components/Toast";
import { Skeleton } from "@/components/Skeleton";
import { PlusCircle, Edit, Trash2, Tag, Check, X } from "lucide-react";
import { slugify } from "@/lib/utils";

export default function AdminGenresPage() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadGenres = useCallback(async () => {
    setLoading(true);
    try { setGenres(await getGenres()); }
    catch { toast.error("Failed to load genres."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadGenres(); }, [loadGenres]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSubmitting(true);
    try {
      const ref = await addGenre({ name: newName.trim(), slug: slugify(newName) });
      setGenres(prev => [...prev, { id: ref.id, name: newName.trim(), slug: slugify(newName) }]);
      setNewName("");
      setAdding(false);
      toast.success("Genre added!");
    } catch { toast.error("Failed to add genre."); }
    finally { setSubmitting(false); }
  };

  const handleEdit = async (id: string) => {
    if (!editName.trim()) return;
    setSubmitting(true);
    try {
      await updateGenre(id, { name: editName.trim(), slug: slugify(editName) });
      setGenres(prev => prev.map(g => g.id === id ? { ...g, name: editName.trim(), slug: slugify(editName) } : g));
      setEditId(null);
      toast.success("Genre updated!");
    } catch { toast.error("Failed to update genre."); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete genre "${name}"?`)) return;
    try {
      await deleteGenre(id);
      setGenres(prev => prev.filter(g => g.id !== id));
      toast.success("Genre deleted.");
    } catch { toast.error("Failed to delete genre."); }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">Genres</h1>
          <p className="text-gray-500 mt-1">{genres.length} genres</p>
        </div>
        <button onClick={() => setAdding(true)}
          className="flex items-center gap-2 bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold px-5 py-2.5 rounded-xl transition-colors">
          <PlusCircle className="w-4 h-4" /> Add Genre
        </button>
      </div>

      {/* Add form */}
      {adding && (
        <form onSubmit={handleAdd} className="bg-zinc-950 border border-netflix-red/30 rounded-2xl p-5 mb-6 flex gap-3">
          <input autoFocus value={newName} onChange={e => setNewName(e.target.value)} placeholder="Genre name (e.g. Action)"
            className="flex-1 bg-zinc-900 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-netflix-red transition-colors text-sm placeholder:text-gray-600" />
          <button type="submit" disabled={submitting}
            className="bg-netflix-red hover:bg-netflix-red-hover text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors disabled:opacity-50">
            {submitting ? "Saving..." : "Save"}
          </button>
          <button type="button" onClick={() => { setAdding(false); setNewName(""); }}
            className="bg-white/5 hover:bg-white/10 text-gray-400 px-4 py-2.5 rounded-xl font-medium text-sm transition-colors">
            Cancel
          </button>
        </form>
      )}

      <div className="bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : genres.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <Tag className="w-12 h-12 text-gray-700 mb-3" />
            <p className="text-white font-semibold mb-1">No genres yet</p>
            <p className="text-gray-500 text-sm">Add genres to categorize your content.</p>
          </div>
        ) : (
          <ul className="divide-y divide-white/5">
            {genres.map(genre => (
              <li key={genre.id} className="flex items-center justify-between px-6 py-4 hover:bg-white/2 transition-colors">
                {editId === genre.id ? (
                  <div className="flex items-center gap-3 flex-1 mr-4">
                    <input autoFocus value={editName} onChange={e => setEditName(e.target.value)}
                      className="flex-1 bg-zinc-900 border border-netflix-red rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none" />
                    <button onClick={() => handleEdit(genre.id)} disabled={submitting} className="text-green-400 hover:text-green-300">
                      <Check className="w-4 h-4" />
                    </button>
                    <button onClick={() => setEditId(null)} className="text-gray-400 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">
                      <Tag className="w-4 h-4 text-netflix-red" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{genre.name}</p>
                      <p className="text-gray-600 text-xs">/{genre.slug}</p>
                    </div>
                  </div>
                )}
                {editId !== genre.id && (
                  <div className="flex items-center gap-1">
                    <button onClick={() => { setEditId(genre.id); setEditName(genre.name); }}
                      className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(genre.id, genre.name)}
                      className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
