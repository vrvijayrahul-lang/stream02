"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Info, Volume2, VolumeX, ChevronLeft, ChevronRight } from "lucide-react";
import { Movie, Series } from "@/types/content";
import { cn } from "@/lib/utils";

type FeaturedItem = Movie | Series;

interface HeroBannerProps {
  items: FeaturedItem[];
}

export default function HeroBanner({ items }: HeroBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % items.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [items.length]);

  if (!items.length) return null;

  const current = items[currentIndex];
  const isMovie = "duration" in current;
  const href = isMovie ? `/movies/${current.id}` : `/series/${current.id}`;

  return (
    <div className="relative h-[85vh] min-h-[520px] w-full overflow-hidden bg-netflix-black">
      {/* Backdrop Image */}
      <div className="absolute inset-0">
        {current.backdropURL ? (
          <Image
            src={current.backdropURL}
            alt={current.title}
            fill
            priority
            className="object-cover object-center transition-opacity duration-700"
            sizes="100vw"
          />
        ) : current.posterURL ? (
          <Image
            src={current.posterURL}
            alt={current.title}
            fill
            priority
            className="object-cover object-top transition-opacity duration-700"
            sizes="100vw"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-netflix-black" />
        )}
      </div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-transparent to-black/30" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end pb-20 px-6 sm:px-12 max-w-2xl">
        {/* Badge */}
        <div className="flex items-center gap-2 mb-4">
          <span className="bg-netflix-red text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
            {isMovie ? "Movie" : "Series"}
          </span>
          {current.isTrending && (
            <span className="bg-white/10 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full border border-white/20">
              🔥 Trending
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-black text-white font-heading leading-none mb-4 drop-shadow-2xl">
          {current.title}
        </h1>

        {/* Meta */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-green-400 font-bold text-sm">{(current.rating * 10).toFixed(0)}% Match</span>
          <span className="text-gray-300 text-sm">{current.releaseYear}</span>
          <span className="border border-gray-500 text-gray-300 text-xs px-1.5 py-0.5 rounded">HD</span>
          {current.language && (
            <span className="text-gray-400 text-sm uppercase">{current.language}</span>
          )}
        </div>

        {/* Description */}
        <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6 line-clamp-3 max-w-lg">
          {current.description}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          <Link
            href={`/watch/${isMovie ? "movie" : "series"}/${current.id}`}
            className="flex items-center gap-2 bg-white text-black font-bold px-8 py-3 rounded-xl hover:bg-gray-200 transition-colors text-sm sm:text-base"
          >
            <Play className="w-5 h-5 fill-black" />
            Play
          </Link>
          <Link
            href={href}
            className="flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/30 transition-colors text-sm sm:text-base border border-white/20"
          >
            <Info className="w-5 h-5" />
            More Info
          </Link>
          <button
            onClick={() => setMuted(!muted)}
            className="ml-auto bg-white/10 backdrop-blur-sm border border-white/20 text-white p-3 rounded-xl hover:bg-white/20 transition-colors"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Navigation dots */}
      {items.length > 1 && (
        <div className="absolute bottom-6 right-8 flex items-center gap-2">
          <button onClick={() => setCurrentIndex(prev => (prev - 1 + items.length) % items.length)} className="text-white/60 hover:text-white transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={cn("w-2 h-2 rounded-full transition-all duration-300", i === currentIndex ? "bg-netflix-red w-6" : "bg-white/40 hover:bg-white/70")}
            />
          ))}
          <button onClick={() => setCurrentIndex(prev => (prev + 1) % items.length)} className="text-white/60 hover:text-white transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
