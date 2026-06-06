import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../../core/theme/app_theme.dart';
import '../providers/movies_providers.dart';

class MovieDetailScreen extends ConsumerWidget {
  final String slug;
  const MovieDetailScreen({super.key, required this.slug});

  String _formatDuration(int seconds) {
    final h = seconds ~/ 3600;
    final m = (seconds % 3600) ~/ 60;
    if (h > 0) return '${h}h ${m}m';
    return '${m}m';
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final movieAsync = ref.watch(movieDetailProvider(slug));
    return movieAsync.when(
      data: (movie) => Scaffold(
        backgroundColor: AppColors.bgPrimary,
        body: CustomScrollView(
          slivers: [
            SliverAppBar(
              expandedHeight: 320,
              pinned: true,
              backgroundColor: AppColors.bgPrimary,
              flexibleSpace: FlexibleSpaceBar(
                background: Stack(
                  fit: StackFit.expand,
                  children: [
                    movie.backdropUrl != null
                      ? CachedNetworkImage(imageUrl: movie.backdropUrl!, fit: BoxFit.cover)
                      : Container(color: AppColors.bgTertiary),
                    Container(decoration: const BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.transparent, AppColors.bgPrimary], stops: [0.5, 1.0]))),
                  ],
                ),
              ),
            ),
            SliverPadding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 40),
              sliver: SliverList(
                delegate: SliverChildListDelegate([
                  // Genre chips
                  if (movie.genres.isNotEmpty) Wrap(
                    spacing: 6,
                    children: movie.genres.take(3).map((g) => Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(color: AppColors.gold.withOpacity(0.12), borderRadius: BorderRadius.circular(12), border: Border.all(color: AppColors.gold.withOpacity(0.3))),
                      child: Text(g.name, style: const TextStyle(color: AppColors.gold, fontSize: 10, fontWeight: FontWeight.w600)),
                    )).toList(),
                  ),
                  const SizedBox(height: 12),
                  Text(movie.title, style: const TextStyle(fontFamily: AppFonts.display, fontSize: 28, fontWeight: FontWeight.bold, color: AppColors.textPrimary, height: 1.2)),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      const Icon(Icons.star, color: AppColors.gold, size: 16),
                      const SizedBox(width: 4),
                      Text(movie.averageRating.toStringAsFixed(1), style: const TextStyle(color: AppColors.gold, fontWeight: FontWeight.bold, fontSize: 14)),
                      const SizedBox(width: 12),
                      Container(width: 3, height: 3, decoration: const BoxDecoration(color: AppColors.textMuted, shape: BoxShape.circle)),
                      const SizedBox(width: 12),
                      Text('${movie.releaseYear}', style: const TextStyle(color: AppColors.textMuted, fontSize: 13)),
                      const SizedBox(width: 12),
                      Container(width: 3, height: 3, decoration: const BoxDecoration(color: AppColors.textMuted, shape: BoxShape.circle)),
                      const SizedBox(width: 12),
                      Text(_formatDuration(movie.duration), style: const TextStyle(color: AppColors.textMuted, fontSize: 13)),
                      const SizedBox(width: 12),
                      Container(padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1), decoration: BoxDecoration(border: Border.all(color: AppColors.textMuted), borderRadius: BorderRadius.circular(3)), child: Text(movie.rating, style: const TextStyle(color: AppColors.textMuted, fontSize: 10))),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Row(
                    children: [
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () => context.push('/watch/${movie.id}?title=${Uri.encodeComponent(movie.title)}&type=movie'),
                          icon: const Icon(Icons.play_arrow, size: 22),
                          label: const Text('Watch Now'),
                          style: ElevatedButton.styleFrom(minimumSize: const Size(0, 48)),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Container(
                        width: 48, height: 48,
                        decoration: BoxDecoration(color: AppColors.glassLight, borderRadius: BorderRadius.circular(10), border: Border.all(color: AppColors.glassBorder)),
                        child: const Icon(Icons.add, color: AppColors.textPrimary, size: 22),
                      ),
                      const SizedBox(width: 10),
                      Container(
                        width: 48, height: 48,
                        decoration: BoxDecoration(color: AppColors.glassLight, borderRadius: BorderRadius.circular(10), border: Border.all(color: AppColors.glassBorder)),
                        child: const Icon(Icons.download_outlined, color: AppColors.textPrimary, size: 20),
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  const Text('Synopsis', style: TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 15, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 8),
                  Text(movie.description, style: const TextStyle(color: AppColors.textSecondary, height: 1.7, fontSize: 14)),
                  const SizedBox(height: 24),
                  if (movie.country.isNotEmpty) Row(
                    children: [
                      const Text('Country: ', style: TextStyle(color: AppColors.textMuted, fontSize: 13)),
                      Text(movie.country, style: const TextStyle(color: AppColors.textSecondary, fontSize: 13)),
                    ],
                  ),
                ]),
              ),
            ),
          ],
        ),
      ),
      loading: () => const Scaffold(backgroundColor: AppColors.bgPrimary, body: Center(child: CircularProgressIndicator(color: AppColors.gold))),
      error: (e, _) => Scaffold(backgroundColor: AppColors.bgPrimary, body: Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [const Icon(Icons.error_outline, color: AppColors.error, size: 48), const SizedBox(height: 12), Text('$e', style: const TextStyle(color: AppColors.textMuted, fontSize: 13), textAlign: TextAlign.center)]))),
    );
  }
}
