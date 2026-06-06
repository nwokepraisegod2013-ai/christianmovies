import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/presentation/login_screen.dart';
import '../../features/auth/presentation/register_screen.dart';
import '../../features/auth/presentation/onboarding_screen.dart';
import '../../features/home/presentation/home_screen.dart';
import '../../features/movies/presentation/movie_detail_screen.dart';
import '../../features/streaming/presentation/player_screen.dart';
import '../../features/browse/presentation/browse_screen.dart';
import '../../features/profile/presentation/profile_screen.dart';
import '../../features/subscription/presentation/pricing_screen.dart';
import '../../features/live/presentation/live_screen.dart';
import '../../features/search/presentation/search_screen.dart';
import '../../features/downloads/presentation/downloads_screen.dart';
import '../providers/auth_providers.dart';
import '../widgets/main_shell.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateProvider);

  return GoRouter(
    initialLocation: '/',
    debugLogDiagnostics: false,
    redirect: (context, state) {
      final isLoggedIn = authState.isLoggedIn;
      final isOnboarded = authState.isOnboarded;
      final path = state.matchedLocation;

      final authRoutes = ['/login', '/register'];
      final publicRoutes = [...authRoutes, '/onboarding'];

      if (!isOnboarded && path != '/onboarding') return '/onboarding';
      if (!isLoggedIn && !publicRoutes.contains(path)) return '/login';
      if (isLoggedIn && authRoutes.contains(path)) return '/';
      return null;
    },
    routes: [
      // Onboarding
      GoRoute(
        path: '/onboarding',
        builder: (_, __) => const OnboardingScreen(),
      ),

      // Auth
      GoRoute(
        path: '/login',
        builder: (_, __) => const LoginScreen(),
      ),
      GoRoute(
        path: '/register',
        builder: (_, __) => const RegisterScreen(),
      ),

      // Main Shell (with bottom nav)
      ShellRoute(
        builder: (context, state, child) => MainShell(child: child),
        routes: [
          GoRoute(
            path: '/',
            builder: (_, __) => const HomeScreen(),
          ),
          GoRoute(
            path: '/browse',
            builder: (_, __) => const BrowseScreen(),
          ),
          GoRoute(
            path: '/live',
            builder: (_, __) => const LiveScreen(),
          ),
          GoRoute(
            path: '/downloads',
            builder: (_, __) => const DownloadsScreen(),
          ),
          GoRoute(
            path: '/profile',
            builder: (_, __) => const ProfileScreen(),
          ),
        ],
      ),

      // Movie Detail
      GoRoute(
        path: '/movies/:slug',
        pageBuilder: (context, state) {
          final slug = state.pathParameters['slug']!;
          return CustomTransitionPage(
            child: MovieDetailScreen(slug: slug),
            transitionsBuilder: (_, animation, __, child) =>
                FadeTransition(opacity: animation, child: child),
          );
        },
      ),

      // Search
      GoRoute(
        path: '/search',
        builder: (_, __) => const SearchScreen(),
      ),

      // Pricing
      GoRoute(
        path: '/pricing',
        builder: (_, __) => const PricingScreen(),
      ),

      // Player (fullscreen)
      GoRoute(
        path: '/watch/:id',
        pageBuilder: (context, state) {
          final id = state.pathParameters['id']!;
          final title = state.uri.queryParameters['title'] ?? '';
          final type = state.uri.queryParameters['type'] ?? 'movie';
          final resumeAt = int.tryParse(state.uri.queryParameters['resume'] ?? '') ?? 0;

          return CustomTransitionPage(
            fullscreenDialog: true,
            child: PlayerScreen(
              contentId: id,
              contentType: type,
              title: title,
              initialPosition: resumeAt,
            ),
            transitionsBuilder: (_, animation, __, child) =>
                FadeTransition(opacity: animation, child: child),
          );
        },
      ),
    ],

    errorBuilder: (context, state) => Scaffold(
      backgroundColor: const Color(0xFF080808),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, color: Color(0xFF606068), size: 48),
            const SizedBox(height: 12),
            Text(
              'Page not found',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            TextButton(
              onPressed: () => context.go('/'),
              child: const Text('Go Home'),
            ),
          ],
        ),
      ),
    ),
  );
});
