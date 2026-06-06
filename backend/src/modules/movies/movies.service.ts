import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { PrismaService } from '../../database/prisma.service';
import { S3Service } from '../streaming/s3.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { BrowseMoviesDto } from './dto/browse-movies.dto';
import type { Movie, Prisma } from '@prisma/client';

@Injectable()
export class MoviesService {
  private readonly logger = new Logger(MoviesService.name);
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 min

  constructor(
    private readonly prisma: PrismaService,
    private readonly s3Service: S3Service,
    @InjectQueue('video-processing') private readonly videoQueue: Queue,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  private readonly MOVIE_INCLUDE: Prisma.MovieInclude = {
    genres: { include: { genre: true } },
    categories: { include: { category: true } },
    cast: true,
    studio: true,
    ministry: true,
    subtitleTracks: true,
  };

  // ─── Featured ────────────────────────────────────────────────────────────────

  async getFeatured(): Promise<Movie[]> {
    const cached = await this.cache.get<Movie[]>('movies:featured');
    if (cached) return cached;

    const movies = await this.prisma.movie.findMany({
      where: { isFeatured: true, status: 'PUBLISHED' },
      include: this.MOVIE_INCLUDE,
      orderBy: { updatedAt: 'desc' },
      take: 8,
    });

    await this.cache.set('movies:featured', movies, this.CACHE_TTL);
    return movies;
  }

  // ─── Trending ────────────────────────────────────────────────────────────────

  async getTrending(): Promise<Movie[]> {
    const cached = await this.cache.get<Movie[]>('movies:trending');
    if (cached) return cached;

    const movies = await this.prisma.movie.findMany({
      where: { status: 'PUBLISHED' },
      include: this.MOVIE_INCLUDE,
      orderBy: [{ totalViews: 'desc' }, { averageRating: 'desc' }],
      take: 20,
    });

    await this.cache.set('movies:trending', movies, this.CACHE_TTL);
    return movies;
  }

  // ─── New Releases ─────────────────────────────────────────────────────────────

  async getNewReleases(): Promise<Movie[]> {
    const movies = await this.prisma.movie.findMany({
      where: { status: 'PUBLISHED' },
      include: this.MOVIE_INCLUDE,
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    return movies;
  }

  // ─── Top 10 ───────────────────────────────────────────────────────────────────

  async getTop10(): Promise<Movie[]> {
    const cached = await this.cache.get<Movie[]>('movies:top10');
    if (cached) return cached;

    // Top 10 based on weekly views (using raw for now; can be Redis-based)
    const movies = await this.prisma.movie.findMany({
      where: { status: 'PUBLISHED' },
      include: this.MOVIE_INCLUDE,
      orderBy: [{ totalViews: 'desc' }, { averageRating: 'desc' }],
      take: 10,
    });

    await this.cache.set('movies:top10', movies, 60 * 60 * 1000);
    return movies;
  }

  // ─── Browse ───────────────────────────────────────────────────────────────────

  async browse(dto: BrowseMoviesDto) {
    const where: Prisma.MovieWhereInput = {
      status: 'PUBLISHED',
      ...(dto.genres?.length && { genres: { some: { genre: { slug: { in: dto.genres } } } } }),
      ...(dto.categories?.length && { categories: { some: { category: { slug: { in: dto.categories } } } } }),
      ...(dto.country && { country: dto.country }),
      ...(dto.language && { language: dto.language }),
      ...(dto.year && { releaseYear: dto.year }),
      ...(dto.isPremium !== undefined && { isPremium: dto.isPremium }),
      ...(dto.region === 'africa' && { country: { in: ['NG', 'GH', 'KE', 'ZA', 'ET', 'TZ', 'UG', 'CM'] } }),
    };

    const orderBy: Prisma.MovieOrderByWithRelationInput =
      dto.sortBy === 'popular'  ? { totalViews: 'desc' }
      : dto.sortBy === 'rating' ? { averageRating: 'desc' }
      : dto.sortBy === 'latest' ? { createdAt: 'desc' }
      : { totalViews: 'desc' };

    const page = dto.page ?? 1;
    const limit = Math.min(dto.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const [movies, total] = await this.prisma.$transaction([
      this.prisma.movie.findMany({ where, include: this.MOVIE_INCLUDE, orderBy, skip, take: limit }),
      this.prisma.movie.count({ where }),
    ]);

    return {
      data: movies,
      meta: {
        page, limit, total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  // ─── Find by Slug ─────────────────────────────────────────────────────────────

  async findBySlug(slug: string): Promise<Movie> {
    const cacheKey = `movie:slug:${slug}`;
    const cached = await this.cache.get<Movie>(cacheKey);
    if (cached) return cached;

    const movie = await this.prisma.movie.findUnique({
      where: { slug },
      include: { ...this.MOVIE_INCLUDE, reviews: { take: 10, orderBy: { createdAt: 'desc' }, include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } } } },
    });

    if (!movie || movie.status !== 'PUBLISHED') {
      throw new NotFoundException('Movie not found.');
    }

    // Increment view count (async, don't await)
    this.prisma.movie.update({ where: { id: movie.id }, data: { totalViews: { increment: 1 } } }).catch(() => {});

    await this.cache.set(cacheKey, movie, 60 * 1000);
    return movie;
  }

  // ─── Create ───────────────────────────────────────────────────────────────────

  async create(dto: CreateMovieDto): Promise<Movie> {
    const slug = this.generateSlug(dto.title);

    const movie = await this.prisma.movie.create({
      data: {
        slug,
        title: dto.title,
        description: dto.description,
        longDescription: dto.longDescription,
        releaseYear: dto.releaseYear,
        duration: dto.duration ?? 0,
        rating: dto.rating ?? 'PG',
        country: dto.country ?? 'NG',
        language: dto.language ?? 'en',
        isPremium: dto.isPremium ?? true,
        isDownloadable: dto.isDownloadable ?? true,
        studioId: dto.studioId,
        ministryId: dto.ministryId,
        status: 'DRAFT',
        genres: dto.genreIds?.length
          ? { create: dto.genreIds.map((id) => ({ genre: { connect: { id } } })) }
          : undefined,
        categories: dto.categoryIds?.length
          ? { create: dto.categoryIds.map((id) => ({ category: { connect: { id } } })) }
          : undefined,
      },
      include: this.MOVIE_INCLUDE,
    });

    return movie;
  }

  // ─── Update ───────────────────────────────────────────────────────────────────

  async update(id: string, dto: UpdateMovieDto): Promise<Movie> {
    const movie = await this.prisma.movie.findUnique({ where: { id } });
    if (!movie) throw new NotFoundException('Movie not found.');

    const updated = await this.prisma.movie.update({
      where: { id },
      data: {
        ...dto,
        genres: dto.genreIds
          ? { deleteMany: {}, create: dto.genreIds.map((gid) => ({ genre: { connect: { id: gid } } })) }
          : undefined,
        categories: dto.categoryIds
          ? { deleteMany: {}, create: dto.categoryIds.map((cid) => ({ category: { connect: { id: cid } } })) }
          : undefined,
      },
      include: this.MOVIE_INCLUDE,
    });

    // Bust cache
    await this.cache.del(`movie:slug:${movie.slug}`);
    await this.cache.del('movies:featured');
    await this.cache.del('movies:trending');

    return updated;
  }

  // ─── Queue Video for Processing ───────────────────────────────────────────────

  async queueVideoProcessing(movieId: string, s3Key: string): Promise<void> {
    await this.videoQueue.add('process-video', { movieId, s3Key }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: true,
    });
    this.logger.log(`Queued video processing for movie ${movieId}`);
  }

  // ─── Upload Presigned URL ─────────────────────────────────────────────────────

  async getUploadPresignedUrl(movieId: string, fileName: string): Promise<{ url: string; key: string }> {
    const key = `uploads/movies/${movieId}/${Date.now()}-${fileName}`;
    const url = await this.s3Service.getPresignedUploadUrl(key);
    return { url, key };
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────────

  private generateSlug(title: string): string {
    const base = title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
    return `${base}-${Date.now().toString(36)}`;
  }
}
