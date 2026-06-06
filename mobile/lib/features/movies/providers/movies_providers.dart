import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/providers/auth_providers.dart';

// ─── Models ───────────────────────────────────────────────────────────────────

class Genre {
  final String id;
  final String name;
  final String slug;
  final String? icon;
  const Genre({required this.id, required this.name, required this.slug, this.icon});
  factory Genre.fromJson(Map<String, dynamic> j) => Genre(id: j['id'], name: j['name'], slug: j['slug'], icon: j['icon']);
}

class Movie {
  final String id;
  final String slug;
  final String title;
  final String description;
  final int releaseYear;
  final int duration;
  final String rating;
  final List<Genre> genres;
  final String? thumbnailUrl;
  final String? backdropUrl;
  final double averageRating;
  final int totalViews;
  final bool isPremium;
  final bool isFeatured;
  final String country;

  const Movie({
    required this.id, required this.slug, required this.title,
    required this.description, required this.releaseYear,
    required this.duration, required this.rating, required this.genres,
    this.thumbnailUrl, this.backdropUrl, required this.averageRating,
    required this.totalViews, required this.isPremium, required this.isFeatured,
    required this.country,
  });

  factory Movie.fromJson(Map<String, dynamic> j) => Movie(
    id: j['id'], slug: j['slug'], title: j['title'],
    description: j['description'] ?? '',
    releaseYear: j['releaseYear'] ?? 2024,
    duration: j['duration'] ?? 0,
    rating: j['rating'] ?? 'PG',
    genres: (j['genres'] as List? ?? []).map((g) {
      final inner = g is Map && g['genre'] != null ? g['genre'] : g;
      return Genre.fromJson(inner as Map<String, dynamic>);
    }).toList(),
    thumbnailUrl: j['thumbnailUrl'],
    backdropUrl: j['backdropUrl'],
    averageRating: (j['averageRating'] ?? 0).toDouble(),
    totalViews: j['totalViews'] ?? 0,
    isPremium: j['isPremium'] ?? false,
    isFeatured: j['isFeatured'] ?? false,
    country: j['country'] ?? 'NG',
  );
}

class StreamSession {
  final String sessionId;
  final String hlsManifestUrl;
  final String signedUrl;
  final String expiresAt;
  final int resumePosition;
  const StreamSession({
    required this.sessionId, required this.hlsManifestUrl,
    required this.signedUrl, required this.expiresAt, required this.resumePosition,
  });
  factory StreamSession.fromJson(Map<String, dynamic> j) => StreamSession(
    sessionId: j['sessionId'] ?? '',
    hlsManifestUrl: j['hlsManifestUrl'] ?? j['signedUrl'] ?? '',
    signedUrl: j['signedUrl'] ?? '',
    expiresAt: j['expiresAt'] ?? '',
    resumePosition: j['resumePosition'] ?? 0,
  );
}

// ─── Movies Providers ─────────────────────────────────────────────────────────

Future<List<Movie>> _fetchMovies(String endpoint, ref) async {
  final dio = ref.read(dioProvider);
  try {
    final res = await dio.get(endpoint);
    final data = res.data['data'] ?? res.data;
    return (data as List).map((j) => Movie.fromJson(j)).toList();
  } catch (e) {
    throw Exception('Failed to load movies: $e');
  }
}

final featuredMoviesProvider = FutureProvider<List<Movie>>((ref) {
  return _fetchMovies('/movies/featured', ref);
});

final trendingMoviesProvider = FutureProvider<List<Movie>>((ref) {
  return _fetchMovies('/movies/trending', ref);
});

final newReleasesProvider = FutureProvider<List<Movie>>((ref) {
  return _fetchMovies('/movies/new-releases', ref);
});

final top10MoviesProvider = FutureProvider<List<Movie>>((ref) {
  return _fetchMovies('/movies/top10', ref);
});

final africanMoviesProvider = FutureProvider<List<Movie>>((ref) {
  return _fetchMovies('/movies/browse?region=africa&limit=12', ref);
});

final movieDetailProvider = FutureProvider.family<Movie, String>((ref, slug) async {
  final dio = ref.read(dioProvider);
  final res = await dio.get('/movies/$slug');
  return Movie.fromJson(res.data['data']);
});
