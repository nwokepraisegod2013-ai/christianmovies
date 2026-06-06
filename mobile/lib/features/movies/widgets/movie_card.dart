import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:go_router/go_router.dart';
import 'package:shimmer/shimmer.dart';

import '../../../core/theme/app_theme.dart';
import '../providers/movies_providers.dart';

enum MovieCardSize { small, medium, large }

// ─── Movie Card ───────────────────────────────────────────────────────────────

class MovieCard extends StatelessWidget {
  final Movie movie;
  final MovieCardSize size;
  final bool showDetails;
  final bool? showIndex;
  final int? index;

  const MovieCard({
    super.key,
    required this.movie,
    this.size = MovieCardSize.medium,
    this.showDetails = true,
    this.showIndex,
    this.index,
  });

  double get _width => switch (size) {
    MovieCardSize.small => 120,
    MovieCardSize.medium => 150,
    MovieCardSize.large => 180,
  };

  double get _height => switch (size) {
    MovieCardSize.small => 178,
    MovieCardSize.medium => 224,
    MovieCardSize.large => 268,
  };

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => context.push('/movies/${movie.slug}'),
      child: SizedBox(
        width: _width + (showIndex == true ? 16 : 0),
        child: Stack(
          children: [
            // Index number (large ghost text)
            if (showIndex == true && index != null)
              Positioned(
                left: 0, bottom: showDetails ? 28 : 0,
                child: Text(
                  '${index! + 1}',
                  style: TextStyle(
                    fontFamily: AppFonts.display,
                    fontSize: 64,
                    fontWeight: FontWeight.w900,
                    color: AppColors.bgTertiary,
                    height: 1,
                    shadows: [Shadow(color: AppColors.gold.withOpacity(0.15), blurRadius: 8)],
                  ),
                ),
              ),

            // Card
            Positioned(
              right: 0, top: 0,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  // Thumbnail
                  ClipRRect(
                    borderRadius: BorderRadius.circular(10),
                    child: SizedBox(
                      width: _width,
                      height: _height,
                      child: Stack(
                        fit: StackFit.expand,
                        children: [
                          // Image
                          CachedNetworkImage(
                            imageUrl: movie.thumbnailUrl ?? '',
                            fit: BoxFit.cover,
                            placeholder: (_, __) => Container(color: AppColors.bgTertiary),
                            errorWidget: (_, __, ___) => Container(
                              color: AppColors.bgTertiary,
                              child: const Icon(Icons.movie_outlined, color: AppColors.textMuted),
                            ),
                          ),

                          // Premium badge
                          if (movie.isPremium)
                            Positioned(
                              top: 6, left: 6,
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                decoration: BoxDecoration(
                                  color: AppColors.gold.withOpacity(0.15),
                                  borderRadius: BorderRadius.circular(4),
                                  border: Border.all(color: AppColors.gold.withOpacity(0.5)),
                                ),
                                child: const Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Icon(Icons.workspace_premium, color: AppColors.gold, size: 8),
                                    SizedBox(width: 2),
                                    Text('PRO', style: TextStyle(color: AppColors.gold, fontSize: 8, fontWeight: FontWeight.bold)),
                                  ],
                                ),
                              ),
                            ),

                          // Rating
                          Positioned(
                            top: 6, right: 6,
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                              decoration: BoxDecoration(
                                color: Colors.black.withOpacity(0.7),
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  const Icon(Icons.star, color: AppColors.gold, size: 10),
                                  const SizedBox(width: 2),
                                  Text(
                                    movie.averageRating.toStringAsFixed(1),
                                    style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold),
                                  ),
                                ],
                              ),
                            ),
                          ),

                          // Play button on tap area
                          Positioned(
                            bottom: 8, right: 8,
                            child: GestureDetector(
                              onTap: () => context.push('/watch/${movie.id}?title=${Uri.encodeComponent(movie.title)}'),
                              child: Container(
                                width: 32,
                                height: 32,
                                decoration: BoxDecoration(
                                  color: AppColors.gold,
                                  borderRadius: BorderRadius.circular(16),
                                  boxShadow: [BoxShadow(color: AppColors.gold.withOpacity(0.4), blurRadius: 8)],
                                ),
                                child: const Icon(Icons.play_arrow, color: AppColors.bgPrimary, size: 18),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),

                  // Title & meta
                  if (showDetails) ...[
                    const SizedBox(height: 8),
                    SizedBox(
                      width: _width,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            movie.title,
                            style: const TextStyle(
                              color: AppColors.textPrimary,
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                              height: 1.3,
                            ),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 2),
                          Text(
                            movie.genres.isNotEmpty
                                ? '${movie.releaseYear} · ${movie.genres.first.name}'
                                : '${movie.releaseYear}',
                            style: const TextStyle(color: AppColors.textMuted, fontSize: 10),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ─── Movie Row ────────────────────────────────────────────────────────────────

class MovieRow extends StatelessWidget {
  final String title;
  final String? subtitle;
  final List<Movie> movies;
  final String? viewAllPath;
  final bool showIndex;
  final MovieCardSize cardSize;

  const MovieRow({
    super.key,
    required this.title,
    this.subtitle,
    required this.movies,
    this.viewAllPath,
    this.showIndex = false,
    this.cardSize = MovieCardSize.medium,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Header
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: Theme.of(context).textTheme.headlineSmall),
                    if (subtitle != null)
                      Text(subtitle!, style: Theme.of(context).textTheme.bodySmall),
                  ],
                ),
              ),
              if (viewAllPath != null)
                GestureDetector(
                  onTap: () => context.push(viewAllPath!),
                  child: const Row(
                    children: [
                      Text('View All', style: TextStyle(color: AppColors.gold, fontSize: 12)),
                      SizedBox(width: 2),
                      Icon(Icons.chevron_right, color: AppColors.gold, size: 16),
                    ],
                  ),
                ),
            ],
          ),
        ),

        // Scroll Row
        SizedBox(
          height: cardSize == MovieCardSize.large ? 340
              : cardSize == MovieCardSize.small ? 220
              : 275,
          child: ListView.builder(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            itemCount: movies.length,
            itemBuilder: (context, i) => Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4),
              child: MovieCard(
                movie: movies[i],
                size: cardSize,
                showIndex: showIndex,
                index: i,
              ),
            ),
          ),
        ),
      ],
    );
  }
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

class MovieRowSkeleton extends StatelessWidget {
  final String title;
  const MovieRowSkeleton({super.key, required this.title});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
          child: Text(title, style: Theme.of(context).textTheme.headlineSmall),
        ),
        SizedBox(
          height: 250,
          child: ListView.builder(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            itemCount: 6,
            itemBuilder: (_, __) => Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4),
              child: Shimmer.fromColors(
                baseColor: AppColors.bgTertiary,
                highlightColor: AppColors.bgSecondary,
                child: Container(
                  width: 150,
                  decoration: BoxDecoration(
                    color: AppColors.bgTertiary,
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}
