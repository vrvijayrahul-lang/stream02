"use client";
import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, Info, Star, Bookmark, Plus } from "lucide-react";
import { Movie, Series } from "@/types/content";
import { formatDuration, getRatingColor } from "@/lib/utils";
import { cn } from "@/lib/utils";

export type ContentItem = (Movie | Series) & { contentType?: "movie" | "series" };

interface ContentRowProps {
  title: string;
  items: ContentItem[];
  viewAllHref?: string;
}

export function ContentRow({ title, items, viewAllHref }: ContentRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const scroll = (direction: "left" | "right") => {
    if (!rowRef.current) return;
    const scrollAmount = rowRef.current.clientWidth * 0.8;
    rowRef.current.scrollBy({ left: direction === "right" ? scrollAmount : -scrollAmount, behavior: "smooth" });
    setTimeout(() => {
      if (!rowRef.current) return;
      setCanScrollLeft(rowRef.current.scrollLeft > 0);
      setCanScrollRight(rowRef.current.scrollLeft + rowRef.current.clientWidth < rowRef.current.scrollWidth - 10);
    }, 400);
  };

  if (!items.length) return null;

  return (
    <div className="mb-8 group/row">
      <div className="flex items-center justify-between px-4 sm:px-8 mb-3">
        <h2 className="text-lg sm:text-xl font-bold text-white font-heading">{title}</h2>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-netflix-red text-sm font-medium hover:text-white transition-colors flex items-center gap-1">
            See all <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>
      <div className="relative">
        {canScrollLeft && (
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-0 bottom-0 z-10 flex items-center justify-center w-12 bg-gradient-to-r from-netflix-black to-transparent opacity-0 group-hover/row:opacity-100 transition-opacity"
          >
            <div className="bg-black/70 p-2 rounded-full">
              <ChevronLeft className="w-5 h-5 text-white" />
            </div>
          </button>
        )}
        <div
          ref={rowRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide px-4 sm:px-8 pb-4"
          style={{ scrollbarWidth: "none" }}
          onScroll={() => {
            if (!rowRef.current) return;
            setCanScrollLeft(rowRef.current.scrollLeft > 0);
            setCanScrollRight(rowRef.current.scrollLeft + rowRef.current.clientWidth < rowRef.current.scrollWidth - 10);
          }}
        >
          {items.map((item) => (
            <ContentCard key={item.id} item={item} />
          ))}
        </div>
        {canScrollRight && (
          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-0 bottom-0 z-10 flex items-center justify-center w-12 bg-gradient-to-l from-netflix-black to-transparent opacity-0 group-hover/row:opacity-100 transition-opacity"
          >
            <div className="bg-black/70 p-2 rounded-full">
              <ChevronRight className="w-5 h-5 text-white" />
            </div>
          </button>
        )}
      </div>
    </div>
  );
}

export function ContentCard({ item }: { item: ContentItem }) {
  const [hovered, setHovered] = useState(false);
  const type = item.contentType || ("duration" in item ? "movie" : "series");
  const href = type === "movie" ? `/movies/${item.id}` : `/series/${item.id}`;

  return (
    <div
      className="relative shrink-0 w-36 sm:w-44 group/card cursor-pointer transition-all duration-300"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link href={href} className="block">
        <div className={cn("relative overflow-hidden rounded-xl transition-all duration-300", hovered ? "scale-105 shadow-2xl shadow-black/60 z-10" : "scale-100")}>
          {item.posterURL ? (
            <Image
              src={item.posterURL}
              alt={item.title}
              width={176}
              height={264}
              className="w-full object-cover aspect-[2/3]"
              loading="lazy"
            />
          ) : (
            <div className="w-full aspect-[2/3] bg-netflix-dark-gray flex items-center justify-center rounded-xl">
              <Play className="w-8 h-8 text-gray-600" />
            </div>
          )}

          {/* Hover overlay */}
          <div className={cn("absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent transition-opacity duration-300", hovered ? "opacity-100" : "opacity-0")}>
            <div className="absolute bottom-0 inset-x-0 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <button className="bg-white text-black rounded-full p-1.5 hover:bg-gray-200 transition-colors">
                  <Play className="w-3 h-3 fill-black" />
                </button>
                <button className="bg-white/20 rounded-full p-1.5 hover:bg-white/30 transition-colors">
                  <Plus className="w-3 h-3 text-white" />
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                <span className="text-xs text-white font-medium">{item.rating.toFixed(1)}</span>
                <span className="text-xs text-gray-400 ml-auto">{item.releaseYear}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-2 px-0.5">
          <p className="text-sm text-white font-medium truncate leading-tight">{item.title}</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {type === "movie" && "duration" in item ? formatDuration((item as Movie).duration) : `${"totalSeasons" in item ? (item as Series).totalSeasons : 0} Seasons`}
          </p>
        </div>
      </Link>
    </div>
  );
}
