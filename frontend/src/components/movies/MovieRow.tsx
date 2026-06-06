'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MovieCard } from './MovieCard';
import type { Movie, WatchProgress } from '@/types';

interface MovieRowProps {
  title: string;
  subtitle?: string;
  movies: Movie[];
  viewAllHref?: string;
  progress?: Record<string, WatchProgress>;
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showIndex?: boolean;
}

export function MovieRow({
  title,
  subtitle,
  movies,
  viewAllHref,
  progress,
  isLoading = false,
  size = 'md',
  showIndex = false,
}: MovieRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!rowRef.current) return;
    const amount = rowRef.current.clientWidth * 0.75;
    rowRef.current.scrollBy({ left: dir === 'right' ? amount : -amount, behavior: 'smooth' });
  };

  return (
    <section className="relative">
      {/* Header */}
      <div className="flex items-end justify-between mb-5 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F5F5F0]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-[#606068] mt-0.5">{subtitle}</p>
          )}
        </div>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="flex items-center gap-1 text-sm text-[#D4A843] hover:text-[#F0C874] transition-colors group shrink-0"
          >
            View All
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {/* Scroll Container */}
      <div className="relative group/row">
        {/* Scroll Buttons */}
        <button
          onClick={() => scroll('left')}
          className={cn(
            'absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 glass rounded-full',
            'flex items-center justify-center text-[#F5F5F0]',
            'opacity-0 group-hover/row:opacity-100 transition-opacity',
            'hover:bg-[rgba(212,168,67,0.1)] hover:border-[rgba(212,168,67,0.3)]',
            '-translate-y-6', // offset for card title below
          )}
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => scroll('right')}
          className={cn(
            'absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 glass rounded-full',
            'flex items-center justify-center text-[#F5F5F0]',
            'opacity-0 group-hover/row:opacity-100 transition-opacity',
            'hover:bg-[rgba(212,168,67,0.1)] hover:border-[rgba(212,168,67,0.3)]',
            '-translate-y-6',
          )}
          aria-label="Scroll right"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Left Fade Mask */}
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#080808] to-transparent z-[5] pointer-events-none" />
        {/* Right Fade Mask */}
        <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#080808] to-transparent z-[5] pointer-events-none" />

        {/* Row */}
        <div
          ref={rowRef}
          className="scroll-row px-4 sm:px-6 lg:px-8"
        >
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} size={size} />
              ))
            : movies.map((movie, idx) => (
                <div key={movie.id} className="relative">
                  {showIndex && (
                    <span
                      className="absolute -left-3 bottom-10 font-display text-6xl font-black text-[rgba(255,255,255,0.06)] select-none z-[1] leading-none"
                      style={{ WebkitTextStroke: '1px rgba(212,168,67,0.15)' }}
                    >
                      {idx + 1}
                    </span>
                  )}
                  <MovieCard
                    movie={movie}
                    progress={progress?.[movie.id]}
                    size={size}
                    className={showIndex ? 'ml-4' : undefined}
                  />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
}

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard({ size }: { size: 'sm' | 'md' | 'lg' }) {
  const widths = { sm: 'w-36 sm:w-44', md: 'w-44 sm:w-52', lg: 'w-52 sm:w-64' };
  const heights = { sm: 'h-52 sm:h-64', md: 'h-64 sm:h-76', lg: 'h-76 sm:h-88' };

  return (
    <div className={cn('shrink-0', widths[size])}>
      <div className={cn('skeleton rounded-xl', heights[size])} />
      <div className="mt-2.5 space-y-1.5">
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton h-3 w-2/5 rounded" />
      </div>
    </div>
  );
}
