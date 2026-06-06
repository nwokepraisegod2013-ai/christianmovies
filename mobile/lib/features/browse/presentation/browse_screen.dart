import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/providers/auth_providers.dart';
import '../../movies/providers/movies_providers.dart';
import '../../movies/widgets/movie_card.dart';

class BrowseScreen extends ConsumerStatefulWidget {
  const BrowseScreen({super.key});
  @override
  ConsumerState<BrowseScreen> createState() => _BrowseScreenState();
}

class _BrowseScreenState extends ConsumerState<BrowseScreen> {
  String _selectedGenre = 'all';

  final _genres = [
    {'id': 'all', 'name': 'All'},
    {'id': 'christian-drama', 'name': 'Drama'},
    {'id': 'faith-miracles', 'name': 'Miracles'},
    {'id': 'marriage-family', 'name': 'Marriage'},
    {'id': 'testimonies', 'name': 'Testimonies'},
    {'id': 'youth', 'name': 'Youth'},
    {'id': 'evangelism', 'name': 'Evangelism'},
    {'id': 'deliverance', 'name': 'Deliverance'},
  ];

  @override
  Widget build(BuildContext context) {
    final moviesAsync = ref.watch(trendingMoviesProvider);

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      appBar: AppBar(
        title: const GoldGradientText(
          'Browse',
          style: TextStyle(fontFamily: AppFonts.display, fontSize: 20, fontWeight: FontWeight.bold),
        ),
        actions: [
          IconButton(icon: const Icon(Icons.search), onPressed: () => context.push('/search')),
        ],
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Genre Filter Chips
          SizedBox(
            height: 48,
            child: ListView.builder(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
              itemCount: _genres.length,
              itemBuilder: (context, i) {
                final g = _genres[i];
                final selected = _selectedGenre == g['id'];
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: GestureDetector(
                    onTap: () => setState(() => _selectedGenre = g['id']!),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                      decoration: BoxDecoration(
                        color: selected ? AppColors.gold.withOpacity(0.15) : AppColors.glassLight,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: selected ? AppColors.gold.withOpacity(0.5) : AppColors.glassBorder,
                        ),
                      ),
                      child: Text(
                        g['name']!,
                        style: TextStyle(
                          color: selected ? AppColors.gold : AppColors.textSecondary,
                          fontSize: 13,
                          fontWeight: selected ? FontWeight.w600 : FontWeight.normal,
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
          ),

          // Movie Grid
          Expanded(
            child: moviesAsync.when(
              data: (movies) => GridView.builder(
                padding: const EdgeInsets.all(12),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  childAspectRatio: 0.62,
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                ),
                itemCount: movies.length,
                itemBuilder: (context, i) => MovieCard(movie: movies[i], size: MovieCardSize.medium),
              ),
              loading: () => const Center(child: CircularProgressIndicator(color: AppColors.gold)),
              error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: AppColors.error))),
            ),
          ),
        ],
      ),
    );
  }
}
