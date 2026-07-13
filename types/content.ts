// types/content.ts
export interface Genre {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface Movie {
  id: string;
  title: string;
  slug: string;
  description: string;
  posterURL: string;
  backdropURL: string;
  trailerURL?: string;
  videoURL?: string;
  genres: string[];
  categories: string[];
  releaseYear: number;
  duration: number; // in minutes
  rating: number; // 0-10
  language: string;
  director?: string;
  cast?: string[];
  isFeatured: boolean;
  isTrending: boolean;
  viewCount: number;
  subtitleFiles?: SubtitleFile[];
  createdAt: number;
  updatedAt: number;
  addedBy?: string;
}

export interface Series {
  id: string;
  title: string;
  slug: string;
  description: string;
  posterURL: string;
  backdropURL: string;
  trailerURL?: string;
  genres: string[];
  categories: string[];
  releaseYear: number;
  rating: number;
  language: string;
  creator?: string;
  cast?: string[];
  isFeatured: boolean;
  isTrending: boolean;
  viewCount: number;
  totalSeasons: number;
  status: "ongoing" | "completed" | "cancelled";
  createdAt: number;
  updatedAt: number;
  addedBy?: string;
}

export interface Season {
  id: string;
  seriesId: string;
  title: string;
  seasonNumber: number;
  description?: string;
  posterURL?: string;
  releaseYear: number;
  episodeCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface Episode {
  id: string;
  seriesId: string;
  seasonId: string;
  title: string;
  episodeNumber: number;
  seasonNumber: number;
  description?: string;
  thumbnailURL?: string;
  videoURL: string;
  duration: number; // in minutes
  subtitleFiles?: SubtitleFile[];
  createdAt: number;
  updatedAt: number;
}

export interface SubtitleFile {
  language: string;
  url: string;
}

export interface WatchHistoryItem {
  id: string;
  userId: string;
  contentId: string;
  contentType: "movie" | "episode";
  seriesId?: string;
  progress: number; // 0-100
  watchedAt: number;
  duration: number;
  currentTime: number;
}

export interface WatchlistItem {
  id: string;
  userId: string;
  contentId: string;
  contentType: "movie" | "series";
  addedAt: number;
}

export interface FavoriteItem {
  id: string;
  userId: string;
  contentId: string;
  contentType: "movie" | "series";
  addedAt: number;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  imageURL?: string;
  targetUrl?: string;
  targetAudience: "all" | "admins" | "users";
  sentAt: number;
  createdBy: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  siteDescription: string;
  logoURL?: string;
  faviconURL?: string;
  primaryColor: string;
  maintenanceMode: boolean;
  allowRegistration: boolean;
  featuredMovieId?: string;
  featuredSeriesId?: string;
  homepageSections: HomepageSection[];
  googleAnalyticsId?: string;
  adsensePublisherId?: string;
  updatedAt: number;
}

export interface HomepageSection {
  id: string;
  title: string;
  type: "trending_movies" | "trending_series" | "recently_added" | "genre" | "custom";
  genreId?: string;
  isActive: boolean;
  order: number;
}

export interface Rating {
  id: string;
  userId: string;
  contentId: string;
  contentType: "movie" | "series";
  rating: number; // 1-10
  review?: string;
  createdAt: number;
}

export interface Comment {
  id: string;
  userId: string;
  contentId: string;
  contentType: "movie" | "series" | "episode";
  text: string;
  createdAt: number;
  updatedAt: number;
  isDeleted?: boolean;
}
