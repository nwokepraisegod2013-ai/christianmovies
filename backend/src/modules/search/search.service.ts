import { Injectable, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { PrismaService } from '../../database/prisma.service';

interface SearchDto {
  q: string;
  limit?: number;
  page?: number;
  genres?: string[];
  categories?: string[];
  country?: string;
  language?: string;
  sortBy?: string;
}

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async search(dto: SearchDto) {
    const query = dto.q?.trim();
    if (!query || query.length < 2) return { movies: [], series: [], categories: [], total: 0, query };

    const cacheKey = `search:${Buffer.from(JSON.stringify(dto)).toString('base64')}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const limit = Math.min(dto.limit ?? 20, 50);

    // Full-text search with PostgreSQL
    const [movies, series, categories] = await Promise.all([
      this.prisma.movie.findMany({
        where: {
          status: 'PUBLISHED',
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
            { director: { contains: query, mode: 'insensitive' } },
            { cast: { some: { name: { contains: query, mode: 'insensitive' } } } },
            { ministry: { name: { contains: query, mode: 'insensitive' } } },
            { genres: { some: { genre: { name: { contains: query, mode: 'insensitive' } } } } },
            { metaKeywords: { has: query.toLowerCase() } },
          ],
          ...(dto.genres?.length && { genres: { some: { genre: { slug: { in: dto.genres } } } } }),
          ...(dto.country && { country: dto.country }),
          ...(dto.language && { language: dto.language }),
        },
        include: {
          genres: { include: { genre: true } },
          ministry: { select: { id: true, name: true } },
        },
        orderBy: [
          { isFeatured: 'desc' },
          { totalViews: 'desc' },
          { averageRating: 'desc' },
        ],
        take: limit,
      }),

      this.prisma.series.findMany({
        where: {
          status: 'PUBLISHED',
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: Math.floor(limit / 2),
      }),

      this.prisma.category.findMany({
        where: {
          name: { contains: query, mode: 'insensitive' },
        },
        take: 5,
      }),
    ]);

    // Relevance scoring: exact title match ranks higher
    const scoredMovies = movies
      .map((m) => ({
        ...m,
        _score:
          m.title.toLowerCase() === query.toLowerCase() ? 100
          : m.title.toLowerCase().startsWith(query.toLowerCase()) ? 80
          : m.title.toLowerCase().includes(query.toLowerCase()) ? 60
          : 40,
      }))
      .sort((a, b) => b._score - a._score)
      .map(({ _score, ...m }) => m);

    const result = {
      movies: scoredMovies,
      series,
      categories,
      total: movies.length + series.length,
      query,
    };

    await this.cache.set(cacheKey, result, 30 * 1000); // 30s cache for search
    return result;
  }

  async getSuggestions(q: string): Promise<string[]> {
    if (!q || q.length < 2) return [];

    const cacheKey = `suggest:${q.toLowerCase()}`;
    const cached = await this.cache.get<string[]>(cacheKey);
    if (cached) return cached;

    const [movies, categories] = await Promise.all([
      this.prisma.movie.findMany({
        where: {
          status: 'PUBLISHED',
          title: { startsWith: q, mode: 'insensitive' },
        },
        select: { title: true },
        take: 5,
      }),
      this.prisma.category.findMany({
        where: { name: { startsWith: q, mode: 'insensitive' } },
        select: { name: true },
        take: 3,
      }),
    ]);

    const suggestions = [
      ...movies.map((m) => m.title),
      ...categories.map((c) => c.name),
    ].slice(0, 8);

    await this.cache.set(cacheKey, suggestions, 60 * 1000);
    return suggestions;
  }

  async getTrendingSearches(): Promise<string[]> {
    // These would normally come from analytics, hardcode popular for now
    return [
      'Mount Zion Films',
      'Miracles',
      'Marriage',
      'Testimonies',
      'Youth',
      'Crusade',
      'Deliverance',
      'Gospel Drama',
    ];
  }
}
