import Link from 'next/link';
import Image from 'next/image';
import type { Category } from '@/types';

const CATEGORY_ICONS: Record<string, string> = {
  drama: '🎭',
  miracles: '✨',
  marriage: '💍',
  evangelism: '🕊️',
  testimonies: '🎙️',
  worship: '🎵',
  youth: '🌟',
  kids: '🧒',
  missions: '🌍',
  deliverance: '🔥',
};

interface CategoryGridProps {
  categories: Category[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/categories/${cat.slug}`}
          className="group relative glass rounded-xl overflow-hidden aspect-video flex items-end p-3
                     hover:border-[rgba(212,168,67,0.3)] transition-all duration-200
                     hover:shadow-gold hover:-translate-y-0.5"
        >
          {cat.thumbnailUrl ? (
            <Image
              src={cat.thumbnailUrl}
              alt={cat.name}
              fill
              className="object-cover opacity-40 group-hover:opacity-50 transition-opacity"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 200px"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[rgba(212,168,67,0.08)] to-[rgba(139,26,26,0.08)]">
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl opacity-30">
                {CATEGORY_ICONS[cat.slug] ?? '🎬'}
              </span>
            </div>
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,8,8,0.9)] via-[rgba(8,8,8,0.4)] to-transparent" />

          {/* Content */}
          <div className="relative z-10 w-full">
            <p className="font-display text-xs font-semibold text-[#F5F5F0] leading-tight group-hover:text-[#D4A843] transition-colors truncate">
              {cat.name}
            </p>
            <p className="text-[0.6rem] text-[#606068] mt-0.5">
              {cat.movieCount.toLocaleString()} titles
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
