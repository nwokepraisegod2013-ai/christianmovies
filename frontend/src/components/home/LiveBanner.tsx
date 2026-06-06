'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Radio, Users, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatCount } from '@/lib/utils';
import type { LiveStream } from '@/types';

interface LiveBannerProps {
  streams: LiveStream[];
}

export function LiveBanner({ streams }: LiveBannerProps) {
  const primary = streams[0];
  if (!primary) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-gold rounded-2xl overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 sm:p-5">
        {/* Thumbnail */}
        <div className="relative shrink-0 w-full sm:w-36 h-20 sm:h-20 rounded-xl overflow-hidden bg-[#111115]">
          {primary.thumbnailUrl && (
            <Image
              src={primary.thumbnailUrl}
              alt={primary.title}
              fill
              className="object-cover"
              sizes="144px"
            />
          )}
          {/* LIVE badge */}
          <div className="absolute top-1.5 left-1.5 flex items-center gap-1 px-1.5 py-0.5 bg-[#C0392B] rounded text-[0.6rem] font-bold text-white">
            <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
            LIVE
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
            <Radio className="w-3.5 h-3.5 text-[#D4A843]" />
            <span className="text-xs font-semibold text-[#D4A843] uppercase tracking-wider">
              Live Now
            </span>
            {primary.viewerCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-[#606068]">
                <Users className="w-3 h-3" />
                {formatCount(primary.viewerCount)} watching
              </span>
            )}
          </div>
          <h3 className="font-display text-sm sm:text-base font-semibold text-[#F5F5F0] truncate">
            {primary.title}
          </h3>
          {primary.ministry && (
            <p className="text-xs text-[#A0A0A8] mt-0.5">{primary.ministry.name}</p>
          )}
        </div>

        {/* Other streams indicators */}
        {streams.length > 1 && (
          <div className="hidden md:flex items-center gap-2">
            {streams.slice(1, 3).map((s) => (
              <div
                key={s.id}
                className="w-2 h-2 bg-[rgba(212,168,67,0.4)] rounded-full animate-pulse"
                title={s.title}
              />
            ))}
            {streams.length > 3 && (
              <span className="text-xs text-[#606068]">+{streams.length - 3} more</span>
            )}
          </div>
        )}

        {/* CTA */}
        <Link
          href={`/live/${primary.id}`}
          className="btn-primary shrink-0 text-sm px-5 py-2.5 whitespace-nowrap"
        >
          Watch Live
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}
