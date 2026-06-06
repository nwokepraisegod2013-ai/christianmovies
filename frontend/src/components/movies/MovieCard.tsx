'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Plus, Check, Star, Clock, Crown, Tv } from 'lucide-react';
import { cn, formatDurationVerbose, getWatchPercentage } from '@/lib/utils';
import type { Movie, WatchProgress } from '@/types';

interface MovieCardProps {
  movie: Movie;
  progress?: WatchProgress;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
  onAddToList?: (movieId: string) => void;
  isInList?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: { card: 'w-36 sm:w-44', image: 'h-52 sm:h-64' },
  md: { card: 'w-44 sm:w-52', image: 'h-64 sm:h-76' },
  lg: { card: 'w-52 sm:w-64', image: 'h-76 sm:h-88' },
};

export function MovieCard({
  movie,
  progress,
  size = 'md',
  showDetails = true,
  onAddToList,
  isInList = false,
  className,
}: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const sizes = SIZE_CLASSES[size];
  const watchPercent = progress ? getWatchPercentage(progress.position, progress.duration) : 0;

  return (
    <div
      className={cn('movie-card shrink-0 group', sizes.card, className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Thumbnail */}
      <div className={cn('relative rounded-xl overflow-hidden bg-[#111115]', sizes.image)}>
        {/* Image */}
        {!imgError ? (
          <Image
            src={movie.thumbnailUrl}
            alt={movie.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 144px, (max-width: 1024px) 208px, 256px"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#111115]">
            <Tv className="w-8 h-8 text-[#404048]" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1.5">
          {movie.isPremium && (
            <span className="badge badge-gold">
              <Crown className="w-2.5 h-2.5 mr-0.5" />
              Premium
            </span>
          )}
          {progress?.completed && (
            <span className="badge" style={{ background: 'rgba(0,180,0,0.15)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.3)' }}>
              ✓ Watched
            </span>
          )}
        </div>

        {/* Rating */}
        <div className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[rgba(0,0,0,0.7)] backdrop-blur-sm">
          <Star className="w-2.5 h-2.5 text-[#D4A843] fill-current" />
          <span className="text-[0.65rem] font-semibold text-[#F5F5F0]">
            {movie.averageRating.toFixed(1)}
          </span>
        </div>

        {/* Hover Overlay */}
        <motion.div
          className="movie-card__overlay absolute inset-0 flex flex-col justify-end p-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Quick Actions */}
          <div className="flex items-center gap-2 mb-3">
            <Link
              href={`/watch/${movie.id}`}
              className="w-9 h-9 bg-[#D4A843] rounded-full flex items-center justify-center shrink-0 hover:bg-[#F0C874] transition-colors shadow-gold"
              aria-label={`Watch ${movie.title}`}
            >
              <Play className="w-4 h-4 text-[#080808] fill-current ml-0.5" />
            </Link>
            {onAddToList && (
              <button
                onClick={(e) => { e.preventDefault(); onAddToList(movie.id); }}
                className="w-9 h-9 glass rounded-full flex items-center justify-center shrink-0 hover:border-[#D4A843] transition-all"
                aria-label={isInList ? 'Remove from list' : 'Add to list'}
              >
                {isInList ? (
                  <Check className="w-3.5 h-3.5 text-[#D4A843]" />
                ) : (
                  <Plus className="w-3.5 h-3.5 text-[#F5F5F0]" />
                )}
              </button>
            )}
          </div>

          {/* Duration */}
          <div className="flex items-center gap-1 text-[#A0A0A8]">
            <Clock className="w-3 h-3" />
            <span className="text-[0.65rem]">{formatDurationVerbose(movie.duration)}</span>
          </div>
        </motion.div>

        {/* Watch Progress Bar */}
        {watchPercent > 0 && watchPercent < 100 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[rgba(255,255,255,0.1)]">
            <div
              className="h-full bg-gradient-to-r from-[#A07830] to-[#D4A843] transition-all"
              style={{ width: `${watchPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Card Info */}
      {showDetails && (
        <div className="mt-2.5 px-0.5">
          <Link href={`/movies/${movie.slug}`}>
            <h3 className="text-sm font-medium text-[#F5F5F0] truncate hover:text-[#D4A843] transition-colors leading-snug">
              {movie.title}
            </h3>
          </Link>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <span className="text-xs text-[#606068]">{movie.releaseYear}</span>
            {movie.genres[0] && (
              <>
                <span className="w-0.5 h-0.5 bg-[#404048] rounded-full" />
                <span className="text-xs text-[#606068]">{movie.genres[0].name}</span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
