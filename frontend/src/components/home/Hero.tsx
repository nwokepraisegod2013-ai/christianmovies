'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Plus, Info, Volume2, VolumeX, Star, Clock } from 'lucide-react';
import { cn, formatDurationVerbose, truncate } from '@/lib/utils';
import type { Movie } from '@/types';

interface HeroProps {
  featuredMovies: Movie[];
}

export function Hero({ featuredMovies }: HeroProps) {
  const [current, setCurrent] = useState(0);
  const [muted, setMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const movie = featuredMovies[current];

  // Auto-advance
  const advance = useCallback(() => {
    if (!isPaused) setCurrent((c) => (c + 1) % featuredMovies.length);
  }, [isPaused, featuredMovies.length]);

  useEffect(() => {
    const timer = setInterval(advance, 8000);
    return () => clearInterval(timer);
  }, [advance]);

  if (!movie) return null;

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ minHeight: 'min(88vh, 800px)' }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Backdrop Images */}
      <AnimatePresence mode="wait">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <Image
            src={movie.backdropUrl}
            alt={movie.title}
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          {/* Gradient overlays */}
          <div className="absolute inset-0 hero-gradient" />
          <div className="absolute inset-0 hero-gradient-bottom" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[rgba(8,8,8,0.3)]" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative h-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-16 sm:pb-20" style={{ minHeight: 'min(88vh, 800px)' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
            className="max-w-xl"
          >
            {/* Featured Badge */}
            <div className="flex items-center gap-2 mb-4">
              <span className="badge badge-gold animate-pulse-gold">
                <span className="w-1.5 h-1.5 bg-[#D4A843] rounded-full mr-1.5 animate-ping" />
                Featured
              </span>
              {movie.ministry && (
                <span className="badge badge-glass">{movie.ministry.name}</span>
              )}
            </div>

            {/* Title */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#F5F5F0] mb-4 leading-tight text-balance">
              {movie.title}
            </h1>

            {/* Meta */}
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <div className="flex items-center gap-1 text-[#D4A843]">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-sm font-semibold">{movie.averageRating.toFixed(1)}</span>
              </div>
              <span className="w-1 h-1 bg-[#404048] rounded-full" />
              <span className="text-sm text-[#A0A0A8]">{movie.releaseYear}</span>
              <span className="w-1 h-1 bg-[#404048] rounded-full" />
              <div className="flex items-center gap-1 text-[#A0A0A8]">
                <Clock className="w-3.5 h-3.5" />
                <span className="text-sm">{formatDurationVerbose(movie.duration)}</span>
              </div>
              <span className="w-1 h-1 bg-[#404048] rounded-full" />
              <span className="rating-badge">{movie.rating}</span>
              {movie.genres.slice(0, 2).map((g) => (
                <span key={g.id} className="badge badge-glass">{g.name}</span>
              ))}
            </div>

            {/* Description */}
            <p className="text-[#A0A0A8] text-base leading-relaxed mb-8 max-w-md">
              {truncate(movie.description, 160)}
            </p>

            {/* CTA Buttons */}
            <div className="flex items-center gap-3 flex-wrap">
              <Link href={`/watch/${movie.id}`} className="btn-primary px-8 py-3.5 text-sm">
                <Play className="w-4 h-4 fill-current" />
                Watch Now
              </Link>
              <button className="btn-secondary px-6 py-3.5 text-sm">
                <Plus className="w-4 h-4" />
                My List
              </button>
              <Link href={`/movies/${movie.slug}`} className="btn-ghost px-4 py-3.5 text-sm">
                <Info className="w-4 h-4" />
                More Info
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Controls */}
        <div className="absolute bottom-6 right-6 sm:right-8 flex items-center gap-3">
          {/* Mute Toggle */}
          <button
            onClick={() => setMuted(!muted)}
            className="w-9 h-9 glass rounded-full flex items-center justify-center text-[#A0A0A8] hover:text-[#F5F5F0] transition-colors"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Slide Indicators */}
          <div className="flex items-center gap-1.5">
            {featuredMovies.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={cn(
                  'transition-all duration-300 rounded-full',
                  i === current
                    ? 'w-6 h-1.5 bg-[#D4A843]'
                    : 'w-1.5 h-1.5 bg-[rgba(255,255,255,0.3)] hover:bg-[rgba(255,255,255,0.5)]',
                )}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
