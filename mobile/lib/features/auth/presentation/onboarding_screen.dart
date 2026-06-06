import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/providers/auth_providers.dart';

class OnboardingScreen extends ConsumerStatefulWidget {
  const OnboardingScreen({super.key});
  @override
  ConsumerState<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends ConsumerState<OnboardingScreen> {
  int _page = 0;
  final _controller = PageController();

  final _pages = [
    { 'title': 'Stream Faith.', 'subtitle': 'Live Truth.', 'body': 'Thousands of Christian movies, gospel dramas, testimonies, and African faith films — all in one place.', 'icon': Icons.play_circle_outline },
    { 'title': 'African Cinema.', 'subtitle': 'Global Faith.', 'body': 'Mount Zion films, Nigerian gospel dramas, church documentaries — celebrating faith from the motherland in stunning quality.', 'icon': Icons.movie_outlined },
    { 'title': 'Watch Anywhere.', 'subtitle': 'Anytime.', 'body': 'Download for offline viewing. Stream live crusades. Never miss a new release. All on your phone.', 'icon': Icons.download_outlined },
  ];

  Future<void> _finish() async {
    await ref.read(authStateProvider.notifier).completeOnboarding();
    if (mounted) context.go('/login');
  }

  @override
  void dispose() { _controller.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: SafeArea(
        child: Column(
          children: [
            Align(alignment: Alignment.centerRight, child: TextButton(onPressed: _finish, child: const Text('Skip', style: TextStyle(color: AppColors.textMuted)))),
            Expanded(
              child: PageView.builder(
                controller: _controller,
                onPageChanged: (i) => setState(() => _page = i),
                itemCount: _pages.length,
                itemBuilder: (context, i) {
                  final p = _pages[i];
                  return Padding(
                    padding: const EdgeInsets.all(32),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          width: 120, height: 120,
                          decoration: BoxDecoration(
                            gradient: const LinearGradient(colors: [AppColors.gold, AppColors.crimson], begin: Alignment.topLeft, end: Alignment.bottomRight),
                            borderRadius: BorderRadius.circular(60),
                          ),
                          child: Icon(p['icon'] as IconData, size: 56, color: Colors.white),
                        ),
                        const SizedBox(height: 48),
                        GoldGradientText(p['title'] as String, style: const TextStyle(fontFamily: AppFonts.display, fontSize: 36, fontWeight: FontWeight.bold), textAlign: TextAlign.center),
                        Text(p['subtitle'] as String, style: const TextStyle(fontFamily: AppFonts.display, fontSize: 36, fontWeight: FontWeight.bold, color: AppColors.textPrimary), textAlign: TextAlign.center),
                        const SizedBox(height: 20),
                        Text(p['body'] as String, style: const TextStyle(color: AppColors.textSecondary, fontSize: 16, height: 1.6), textAlign: TextAlign.center),
                      ],
                    ),
                  );
                },
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                children: [
                  Row(mainAxisAlignment: MainAxisAlignment.center, children: List.generate(3, (i) => AnimatedContainer(duration: const Duration(milliseconds: 300), margin: const EdgeInsets.symmetric(horizontal: 4), width: i == _page ? 24 : 8, height: 8, decoration: BoxDecoration(color: i == _page ? AppColors.gold : AppColors.textMuted, borderRadius: BorderRadius.circular(4))))),
                  const SizedBox(height: 24),
                  ElevatedButton(
                    onPressed: _page < 2 ? () { _controller.nextPage(duration: const Duration(milliseconds: 400), curve: Curves.easeInOut); } : _finish,
                    child: Text(_page < 2 ? 'Next' : 'Get Started'),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
