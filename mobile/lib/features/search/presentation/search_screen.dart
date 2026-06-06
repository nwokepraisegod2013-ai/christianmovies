import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/providers/auth_providers.dart';
import '../../movies/providers/movies_providers.dart';
import '../../movies/widgets/movie_card.dart';

final _searchQueryProvider = StateProvider<String>((ref) => '');

final _searchResultsProvider = FutureProvider.family<List<Movie>, String>((ref, q) async {
  if (q.length < 2) return [];
  final dio = ref.read(dioProvider);
  final res = await dio.get('/search', queryParameters: {'q': q, 'limit': '20'});
  final data = res.data['data'];
  return ((data['movies'] ?? []) as List).map((j) => Movie.fromJson(j)).toList();
});

class SearchScreen extends ConsumerStatefulWidget {
  const SearchScreen({super.key});
  @override
  ConsumerState<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends ConsumerState<SearchScreen> {
  final _ctrl = TextEditingController();
  @override
  void dispose() { _ctrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    final query = ref.watch(_searchQueryProvider);
    final resultsAsync = ref.watch(_searchResultsProvider(query));

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      appBar: AppBar(
        titleSpacing: 0,
        title: TextField(
          controller: _ctrl,
          autofocus: true,
          style: const TextStyle(color: AppColors.textPrimary, fontSize: 15),
          decoration: InputDecoration(
            hintText: 'Search movies, pastors, themes…',
            hintStyle: const TextStyle(color: AppColors.textMuted, fontSize: 15),
            filled: false,
            border: InputBorder.none,
            enabledBorder: InputBorder.none,
            focusedBorder: InputBorder.none,
            prefixIcon: const Icon(Icons.search, color: AppColors.textMuted, size: 20),
            suffixIcon: query.isNotEmpty ? IconButton(icon: const Icon(Icons.clear, color: AppColors.textMuted, size: 18), onPressed: () { _ctrl.clear(); ref.read(_searchQueryProvider.notifier).state = ''; }) : null,
          ),
          onChanged: (v) => ref.read(_searchQueryProvider.notifier).state = v,
        ),
      ),
      body: query.length < 2
        ? Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Popular Searches', style: TextStyle(color: AppColors.textSecondary, fontSize: 13, fontWeight: FontWeight.w600)),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8, runSpacing: 8,
                  children: ['Mount Zion Films', 'Miracles', 'Marriage', 'Testimonies', 'Youth', 'Crusade', 'Deliverance', 'Gospel Drama'].map((term) =>
                    GestureDetector(
                      onTap: () { _ctrl.text = term; ref.read(_searchQueryProvider.notifier).state = term; },
                      child: Container(padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7), decoration: BoxDecoration(color: AppColors.glassLight, borderRadius: BorderRadius.circular(20), border: Border.all(color: AppColors.glassBorder)), child: Text(term, style: const TextStyle(color: AppColors.textSecondary, fontSize: 13))),
                    ),
                  ).toList(),
                ),
              ],
            ),
          )
        : resultsAsync.when(
            data: (movies) => movies.isEmpty
              ? Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [const Icon(Icons.search_off, color: AppColors.textMuted, size: 48), const SizedBox(height: 12), Text('No results for "$query"', style: const TextStyle(color: AppColors.textMuted, fontSize: 15))]))
              : GridView.builder(
                  padding: const EdgeInsets.all(12),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 3, childAspectRatio: 0.62, crossAxisSpacing: 8, mainAxisSpacing: 8),
                  itemCount: movies.length,
                  itemBuilder: (context, i) => MovieCard(movie: movies[i], size: MovieCardSize.small),
                ),
            loading: () => const Center(child: CircularProgressIndicator(color: AppColors.gold)),
            error: (_, __) => const Center(child: Text('Search failed', style: TextStyle(color: AppColors.textMuted))),
          ),
    );
  }
}
