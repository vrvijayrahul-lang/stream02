import { db } from "@/firebase/config";
import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, setDoc, increment, serverTimestamp,
  Timestamp, startAfter, DocumentSnapshot, QueryDocumentSnapshot
} from "firebase/firestore";
import { Movie, Series, Season, Episode, Genre, Category, WatchHistoryItem, WatchlistItem, FavoriteItem, SiteSettings } from "@/types/content";

// ─── Movies ─────────────────────────────────────────────────────────────────

export const getMovies = async (limitCount = 20) => {
  const q = query(collection(db, "movies"), orderBy("createdAt", "desc"), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Movie));
};

export const getMoreMovies = async (lastDoc: DocumentSnapshot, limitCount = 20) => {
  const q = query(collection(db, "movies"), orderBy("createdAt", "desc"), startAfter(lastDoc), limit(limitCount));
  const snap = await getDocs(q);
  return { docs: snap.docs.map(d => ({ id: d.id, ...d.data() } as Movie)), lastDoc: snap.docs[snap.docs.length - 1] };
};

export const getFeaturedMovies = async () => {
  const q = query(collection(db, "movies"), where("isFeatured", "==", true), limit(5));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Movie));
};

export const getTrendingMovies = async (limitCount = 10) => {
  const q = query(collection(db, "movies"), where("isTrending", "==", true), orderBy("viewCount", "desc"), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Movie));
};

export const getMovieBySlug = async (slug: string) => {
  const q = query(collection(db, "movies"), where("slug", "==", slug), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as Movie;
};

export const getMovieById = async (id: string) => {
  const snap = await getDoc(doc(db, "movies", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Movie;
};

export const getMoviesByGenre = async (genreId: string, limitCount = 20) => {
  const q = query(collection(db, "movies"), where("genres", "array-contains", genreId), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Movie));
};

export const addMovie = async (data: Omit<Movie, "id">) => {
  return addDoc(collection(db, "movies"), { ...data, createdAt: Date.now(), updatedAt: Date.now() });
};

export const updateMovie = async (id: string, data: Partial<Movie>) => {
  return updateDoc(doc(db, "movies", id), { ...data, updatedAt: Date.now() });
};

export const deleteMovie = async (id: string) => {
  return deleteDoc(doc(db, "movies", id));
};

export const incrementMovieViews = async (id: string) => {
  return updateDoc(doc(db, "movies", id), { viewCount: increment(1) });
};

// ─── Series ─────────────────────────────────────────────────────────────────

export const getAllSeries = async (limitCount = 20) => {
  const q = query(collection(db, "series"), orderBy("createdAt", "desc"), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Series));
};

export const getTrendingSeries = async (limitCount = 10) => {
  const q = query(collection(db, "series"), where("isTrending", "==", true), orderBy("viewCount", "desc"), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Series));
};

export const getFeaturedSeries = async () => {
  const q = query(collection(db, "series"), where("isFeatured", "==", true), limit(5));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Series));
};

export const getSeriesBySlug = async (slug: string) => {
  const q = query(collection(db, "series"), where("slug", "==", slug), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as Series;
};

export const getSeriesById = async (id: string) => {
  const snap = await getDoc(doc(db, "series", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Series;
};

export const addSeries = async (data: Omit<Series, "id">) => {
  return addDoc(collection(db, "series"), { ...data, createdAt: Date.now(), updatedAt: Date.now() });
};

export const updateSeries = async (id: string, data: Partial<Series>) => {
  return updateDoc(doc(db, "series", id), { ...data, updatedAt: Date.now() });
};

export const deleteSeries = async (id: string) => {
  return deleteDoc(doc(db, "series", id));
};

// ─── Seasons ─────────────────────────────────────────────────────────────────

export const getSeasonsBySeriesId = async (seriesId: string) => {
  const q = query(collection(db, "seasons"), where("seriesId", "==", seriesId), orderBy("seasonNumber", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Season));
};

export const addSeason = async (data: Omit<Season, "id">) => {
  return addDoc(collection(db, "seasons"), { ...data, createdAt: Date.now(), updatedAt: Date.now() });
};

export const updateSeason = async (id: string, data: Partial<Season>) => {
  return updateDoc(doc(db, "seasons", id), { ...data, updatedAt: Date.now() });
};

export const deleteSeason = async (id: string) => {
  return deleteDoc(doc(db, "seasons", id));
};

// ─── Episodes ────────────────────────────────────────────────────────────────

export const getEpisodesBySeasonId = async (seasonId: string) => {
  const q = query(collection(db, "episodes"), where("seasonId", "==", seasonId), orderBy("episodeNumber", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Episode));
};

export const getEpisodeById = async (id: string) => {
  const snap = await getDoc(doc(db, "episodes", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Episode;
};

export const addEpisode = async (data: Omit<Episode, "id">) => {
  return addDoc(collection(db, "episodes"), { ...data, createdAt: Date.now(), updatedAt: Date.now() });
};

export const updateEpisode = async (id: string, data: Partial<Episode>) => {
  return updateDoc(doc(db, "episodes", id), { ...data, updatedAt: Date.now() });
};

export const deleteEpisode = async (id: string) => {
  return deleteDoc(doc(db, "episodes", id));
};

// ─── Genres ─────────────────────────────────────────────────────────────────

export const getGenres = async () => {
  const q = query(collection(db, "genres"), orderBy("name", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Genre));
};

export const addGenre = async (data: Omit<Genre, "id">) => {
  return addDoc(collection(db, "genres"), data);
};

export const updateGenre = async (id: string, data: Partial<Genre>) => {
  return updateDoc(doc(db, "genres", id), data);
};

export const deleteGenre = async (id: string) => {
  return deleteDoc(doc(db, "genres", id));
};

// ─── Categories ──────────────────────────────────────────────────────────────

export const getCategories = async () => {
  const q = query(collection(db, "categories"), orderBy("name", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Category));
};

export const addCategory = async (data: Omit<Category, "id">) => {
  return addDoc(collection(db, "categories"), data);
};

export const updateCategory = async (id: string, data: Partial<Category>) => {
  return updateDoc(doc(db, "categories", id), data);
};

export const deleteCategory = async (id: string) => {
  return deleteDoc(doc(db, "categories", id));
};

// ─── Watch History ────────────────────────────────────────────────────────────

export const getWatchHistory = async (userId: string, limitCount = 20) => {
  const q = query(collection(db, "watchHistory"), where("userId", "==", userId), orderBy("watchedAt", "desc"), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as WatchHistoryItem));
};

export const upsertWatchHistory = async (data: Omit<WatchHistoryItem, "id">) => {
  const q = query(
    collection(db, "watchHistory"),
    where("userId", "==", data.userId),
    where("contentId", "==", data.contentId),
    limit(1)
  );
  const snap = await getDocs(q);
  if (!snap.empty) {
    return updateDoc(doc(db, "watchHistory", snap.docs[0].id), { ...data, watchedAt: Date.now() });
  }
  return addDoc(collection(db, "watchHistory"), { ...data, watchedAt: Date.now() });
};

// ─── Watchlist ───────────────────────────────────────────────────────────────

export const getWatchlist = async (userId: string) => {
  const q = query(collection(db, "watchlist"), where("userId", "==", userId), orderBy("addedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as WatchlistItem));
};

export const addToWatchlist = async (data: Omit<WatchlistItem, "id">) => {
  return addDoc(collection(db, "watchlist"), { ...data, addedAt: Date.now() });
};

export const removeFromWatchlist = async (id: string) => {
  return deleteDoc(doc(db, "watchlist", id));
};

export const isInWatchlist = async (userId: string, contentId: string) => {
  const q = query(collection(db, "watchlist"), where("userId", "==", userId), where("contentId", "==", contentId), limit(1));
  const snap = await getDocs(q);
  return { inWatchlist: !snap.empty, docId: snap.empty ? null : snap.docs[0].id };
};

// ─── Favorites ───────────────────────────────────────────────────────────────

export const getFavorites = async (userId: string) => {
  const q = query(collection(db, "favorites"), where("userId", "==", userId), orderBy("addedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as FavoriteItem));
};

export const addToFavorites = async (data: Omit<FavoriteItem, "id">) => {
  return addDoc(collection(db, "favorites"), { ...data, addedAt: Date.now() });
};

export const removeFromFavorites = async (id: string) => {
  return deleteDoc(doc(db, "favorites", id));
};

export const isInFavorites = async (userId: string, contentId: string) => {
  const q = query(collection(db, "favorites"), where("userId", "==", userId), where("contentId", "==", contentId), limit(1));
  const snap = await getDocs(q);
  return { inFavorites: !snap.empty, docId: snap.empty ? null : snap.docs[0].id };
};

// ─── Site Settings ────────────────────────────────────────────────────────────

export const getSiteSettings = async (): Promise<SiteSettings | null> => {
  const snap = await getDoc(doc(db, "settings", "global"));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as SiteSettings;
};

export const updateSiteSettings = async (data: Partial<SiteSettings>) => {
  return setDoc(doc(db, "settings", "global"), { ...data, updatedAt: Date.now() }, { merge: true });
};

// ─── Search ─────────────────────────────────────────────────────────────────

export const searchContent = async (searchTerm: string) => {
  const term = searchTerm.toLowerCase();
  const [movies, series] = await Promise.all([
    getDocs(query(collection(db, "movies"), orderBy("title"), limit(50))),
    getDocs(query(collection(db, "series"), orderBy("title"), limit(50))),
  ]);

  const matchedMovies = movies.docs
    .map(d => ({ id: d.id, ...d.data(), contentType: "movie" as const }))
    .filter((m: any) => m.title.toLowerCase().includes(term));

  const matchedSeries = series.docs
    .map(d => ({ id: d.id, ...d.data(), contentType: "series" as const }))
    .filter((s: any) => s.title.toLowerCase().includes(term));

  return [...matchedMovies, ...matchedSeries];
};
