import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:go_router/go_router.dart';
import 'package:shimmer/shimmer.dart';

import '../../../core/theme/app_theme.dart';
import '../../movies/providers/movies_providers.dart';
import '../../movies/widgets/movie_card.dart';
import '../../movies/widgets/movie_row.dart';
import '../../live/widgets/live_banner.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  final _scrollController = ScrollController();
  bool _showAppBar = false;

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(() {
      setState(() => _showAppBar = _scrollController.offset > 100);
    });
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final featuredAsync = ref.watch(featuredMoviesProvider);
    final trendingAsync = ref.watch(trendingMoviesProvider);
    final newReleasesAsync = ref.watch(newReleasesProvider);
    final top10Async = ref.watch(top10MoviesProvider);
    final liveAsync = ref.watch(liveStreamsProvider);

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        backgroundColor: _showAppBar
            ? AppColors.bgGlass.withOpacity(0.95)
            : Colors.transparent,
        title: _showAppBar
            ? const GoldGradientText(
                'ChristianMovies',
                style: TextStyle(
                  fontFamily: AppFonts.display,
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              )
            : null,
        actions: [
          IconButton(
            icon: const Icon(Icons.search, color: AppColors.textPrimary),
            onPressed: () => context.push('/search'),
          ),
          IconButton(
            icon: const Icon(Icons.notifications_outlined, color: AppColors.textPrimary),
            onPressed: () {},
          ),
          const SizedBox(width: 4),
        ],
      ),
      body: RefreshIndicator(
        color: AppColors.gold,
        backgroundColor: AppColors.bgSecondary,
        onRefresh: () async {
          ref.invalidate(featuredMoviesProvider);
          ref.invalidate(trendingMoviesProvider);
        },
        child: CustomScrollView(
          controller: _scrollController,
          slivers: [
            // ── Hero Banner ────────────────────────────────────────────────
            SliverToBoxAdapter(
              child: featuredAsync.when(
                data: (movies) => movies.isEmpty
                    ? const SizedBox(height: 500)
                    : _HeroBanner(movies: movies),
                loading: () => const _HeroBannerSkeleton(),
                error: (_, __) => const _HeroBannerSkeleton(),
              ),
            ),

            // ── Live Banner ─────────────────────────────────────────────────
            SliverToBoxAdapter(
              child: liveAsync.when(
                data: (streams) => streams.isNotEmpty
                    ? Padding(
                        padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
                        child: LiveBanner(streams: streams),
                      )
                    : const SizedBox.shrink(),
                loading: () => const SizedBox.shrink(),
                error: (_, __) => const SizedBox.shrink(),
              ),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 24)),

            // ── Trending Now ────────────────────────────────────────────────
            SliverToBoxAdapter(
              child: trendingAsync.when(
                data: (movies) => MovieRow(
                  title: 'Trending Now',
                  subtitle: 'Most watched this week',
                  movies: movies,
                  viewAllPath: '/browse',
                ),
                loading: () => const MovieRowSkeleton(title: 'Trending Now'),
                error: (_, __) => const SizedBox.shrink(),
              ),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 24)),

            // ── Top 10 ──────────────────────────────────────────────────────
            SliverToBoxAdapter(
              child: top10Async.when(
                data: (movies) => MovieRow(
                  title: 'Top 10 in Nigeria',
                  movies: movies,
                  showIndex: true,
                  cardSize: MovieCardSize.large,
                ),
                loading: () => const MovieRowSkeleton(title: 'Top 10 in Nigeria'),
                error: (_, __) => const SizedBox.shrink(),
              ),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 24)),

            // ── New Releases ────────────────────────────────────────────────
            SliverToBoxAdapter(
              child: newReleasesAsync.when(
                data: (movies) => MovieRow(
                  title: 'New Releases',
                  subtitle: 'Fresh faith content',
                  movies: movies,
                  viewAllPath: '/browse?sort=newest',
                ),
                loading: () => const MovieRowSkeleton(title: 'New Releases'),
                error: (_, __) => const SizedBox.shrink(),
              ),
            ),

            // ── Bottom Padding ──────────────────────────────────────────────
            const SliverToBoxAdapter(child: SizedBox(height: 100)),
          ],
        ),
      ),
    );
  }
}

// ─── Hero Banner ──────────────────────────────────────────────────────────────

class _HeroBanner extends StatefulWidget {
  final List<dynamic> movies;
  const _HeroBanner({required this.movies});

  @override
  State<_HeroBanner> createState() => _HeroBannerState();
}

class _HeroBannerState extends State<_HeroBanner> {
  int _current = 0;
  late final PageController _pageController;

  @override
  void initState() {
    super.initState();
    _pageController = PageController();
    _startAutoAdvance();
  }

  void _startAutoAdvance() {
    Future.delayed(const Duration(seconds: 6), () {
      if (!mounted) return;
      final next = (_current + 1) % widget.movies.length;
      _pageController.animateToPage(
        next,
        duration: const Duration(milliseconds: 800),
        curve: Curves.easeInOut,
      );
      _startAutoAdvance();
    });
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.of(context).size;

    return SizedBox(
      height: size.height * 0.65,
      child: Stack(
        children: [
          // Page View
          PageView.builder(
            controller: _pageController,
            onPageChanged: (i) => setState(() => _current = i),
            itemCount: widget.movies.length,
            itemBuilder: (context, i) {
              final movie = widget.movies[i];
              return _HeroSlide(movie: movie);
            },
          ),

          // Bottom gradient
          Positioned(
            bottom: 0, left: 0, right: 0,
            child: Container(
              height: 250,
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [Colors.transparent, Color(0xFF080808)],
                ),
              ),
            ),
          ),

          // Indicators
          Positioned(
            bottom: 16,
            right: 20,
            child: Row(
              children: List.generate(
                widget.movies.length,
                (i) => AnimatedContainer(
                  duration: const Duration(milliseconds: 300),
                  margin: const EdgeInsets.only(left: 4),
                  width: i == _current ? 20 : 6,
                  height: 6,
                  decoration: BoxDecoration(
                    color: i == _current ? AppColors.gold : AppColors.textMuted,
                    borderRadius: BorderRadius.circular(3),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _HeroSlide extends StatelessWidget {
  final dynamic movie;
  const _HeroSlide({required this.movie});

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        // Backdrop
        Positioned.fill(
          child: CachedNetworkImage(
            imageUrl: movie.backdropUrl ?? '',
            fit: BoxFit.cover,
            placeholder: (_, __) => Container(color: AppColors.bgTertiary),
            errorWidget: (_, __, ___) => Container(color: AppColors.bgTertiary),
          ),
        ),

        // Left gradient
        Positioned.fill(
          child: Container(
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.centerLeft,
                end: Alignment.centerRight,
                colors: [Color(0xE6080808), Color(0x44080808)],
              ),
            ),
          ),
        ),

        // Content
        Positioned(
          bottom: 40,
          left: 20,
          right: 60,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              // Category chip
              if (movie.genres?.isNotEmpty == true)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: AppColors.gold.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: AppColors.gold.withOpacity(0.3)),
                  ),
                  child: Text(
                    movie.genres[0].name ?? '',
                    style: const TextStyle(
                      color: AppColors.gold,
                      fontSize: 10,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 1,
                    ),
                  ),
                ),
              const SizedBox(height: 8),

              // Title
              Text(
                movie.title ?? '',
                style: const TextStyle(
                  fontFamily: AppFonts.display,
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                  color: AppColors.textPrimary,
                  height: 1.2,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 8),

              // Meta
              Row(
                children: [
                  const Icon(Icons.star, color: AppColors.gold, size: 14),
                  const SizedBox(width: 4),
                  Text(
                    movie.averageRating?.toStringAsFixed(1) ?? '0.0',
                    style: const TextStyle(
                      color: AppColors.gold,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    '${movie.releaseYear ?? ''}',
                    style: const TextStyle(color: AppColors.textMuted, fontSize: 12),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                    decoration: BoxDecoration(
                      border: Border.all(color: AppColors.textMuted),
                      borderRadius: BorderRadius.circular(3),
                    ),
                    child: Text(
                      movie.rating ?? 'PG',
                      style: const TextStyle(color: AppColors.textMuted, fontSize: 10),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),

              // CTA Buttons
              Row(
                children: [
                  Expanded(
                    child: ElevatedButton.icon(
                      onPressed: () => context.push('/watch/${movie.id}?title=${Uri.encodeComponent(movie.title ?? '')}'),
                      icon: const Icon(Icons.play_arrow, size: 20),
                      label: const Text('Watch Now'),
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size(0, 44),
                        textStyle: const TextStyle(
                          fontFamily: AppFonts.display,
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  GestureDetector(
                    onTap: () => context.push('/movies/${movie.slug}'),
                    child: Container(
                      height: 44,
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      decoration: BoxDecoration(
                        color: AppColors.glassLight,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: AppColors.glassBorder),
                      ),
                      child: const Row(
                        children: [
                          Icon(Icons.info_outline, size: 16, color: AppColors.textPrimary),
                          SizedBox(width: 6),
                          Text(
                            'Info',
                            style: TextStyle(
                              fontFamily: AppFonts.body,
                              color: AppColors.textPrimary,
                              fontSize: 13,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _HeroBannerSkeleton extends StatelessWidget {
  const _HeroBannerSkeleton();

  @override
  Widget build(BuildContext context) {
    return Shimmer.fromColors(
      baseColor: AppColors.bgTertiary,
      highlightColor: AppColors.bgSecondary,
      child: Container(
        height: MediaQuery.of(context).size.height * 0.65,
        color: AppColors.bgTertiary,
      ),
    );
  }
}
