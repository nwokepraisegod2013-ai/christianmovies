import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/providers/auth_providers.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authStateProvider);

    final menuItems = [
      {'icon': Icons.workspace_premium_outlined, 'label': 'Manage Subscription', 'route': '/pricing', 'gold': true},
      {'icon': Icons.favorite_outline, 'label': 'My Watchlist', 'route': null, 'gold': false},
      {'icon': Icons.history_outlined, 'label': 'Watch History', 'route': null, 'gold': false},
      {'icon': Icons.download_outlined, 'label': 'Downloads', 'route': '/downloads', 'gold': false},
      {'icon': Icons.notifications_outlined, 'label': 'Notifications', 'route': null, 'gold': false},
      {'icon': Icons.language_outlined, 'label': 'Language & Subtitles', 'route': null, 'gold': false},
      {'icon': Icons.shield_outlined, 'label': 'Parental Controls', 'route': null, 'gold': false},
      {'icon': Icons.help_outline, 'label': 'Help & Support', 'route': null, 'gold': false},
      {'icon': Icons.info_outline, 'label': 'About ChristianMovies', 'route': null, 'gold': false},
    ];

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      appBar: AppBar(
        title: const GoldGradientText(
          'Profile',
          style: TextStyle(fontFamily: AppFonts.display, fontSize: 20, fontWeight: FontWeight.bold),
        ),
      ),
      body: ListView(
        children: [
          // Profile Header
          Container(
            margin: const EdgeInsets.all(20),
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppColors.bgGlass,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.glassBorder),
            ),
            child: Row(
              children: [
                // Avatar
                Container(
                  width: 64, height: 64,
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [AppColors.gold, AppColors.crimson],
                      begin: Alignment.topLeft, end: Alignment.bottomRight,
                    ),
                    borderRadius: BorderRadius.circular(32),
                  ),
                  child: const Icon(Icons.person, color: Colors.white, size: 32),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Beloved Believer',
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: 4),
                      // Subscription badge
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: AppColors.gold.withOpacity(0.15),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.gold.withOpacity(0.4)),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.workspace_premium, color: AppColors.gold, size: 12),
                            SizedBox(width: 4),
                            Text('Free Plan', style: TextStyle(color: AppColors.gold, fontSize: 11, fontWeight: FontWeight.w600)),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.edit_outlined, color: AppColors.textMuted),
                  onPressed: () {},
                ),
              ],
            ),
          ),

          // Upgrade Banner
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 20),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [AppColors.gold.withOpacity(0.15), AppColors.crimson.withOpacity(0.1)],
                begin: Alignment.topLeft, end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: AppColors.gold.withOpacity(0.3)),
            ),
            child: Row(
              children: [
                const Icon(Icons.bolt, color: AppColors.gold, size: 28),
                const SizedBox(width: 12),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Upgrade to Premium', style: TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.bold, fontSize: 14)),
                      Text('Unlock 4K, downloads & more', style: TextStyle(color: AppColors.textMuted, fontSize: 12)),
                    ],
                  ),
                ),
                ElevatedButton(
                  onPressed: () => context.push('/pricing'),
                  style: ElevatedButton.styleFrom(
                    minimumSize: const Size(80, 34),
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    textStyle: const TextStyle(fontSize: 12),
                  ),
                  child: const Text('Upgrade'),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Menu Items
          ...menuItems.map((item) => ListTile(
            contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 2),
            leading: Container(
              width: 38, height: 38,
              decoration: BoxDecoration(
                color: (item['gold'] as bool) ? AppColors.gold.withOpacity(0.12) : AppColors.glassLight,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(
                item['icon'] as IconData,
                size: 20,
                color: (item['gold'] as bool) ? AppColors.gold : AppColors.textSecondary,
              ),
            ),
            title: Text(
              item['label'] as String,
              style: TextStyle(
                color: (item['gold'] as bool) ? AppColors.gold : AppColors.textPrimary,
                fontSize: 14,
                fontWeight: FontWeight.w500,
              ),
            ),
            trailing: const Icon(Icons.chevron_right, color: AppColors.textMuted, size: 18),
            onTap: () {
              final route = item['route'] as String?;
              if (route != null) context.push(route);
            },
          )),

          // Sign Out
          const SizedBox(height: 8),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: OutlinedButton.icon(
              onPressed: () async {
                final dio = ref.read(dioProvider);
                await ref.read(authStateProvider.notifier).logout(dio);
                if (context.mounted) context.go('/login');
              },
              icon: const Icon(Icons.logout, size: 18, color: AppColors.error),
              label: const Text('Sign Out', style: TextStyle(color: AppColors.error)),
              style: OutlinedButton.styleFrom(
                side: BorderSide(color: AppColors.error.withOpacity(0.3)),
              ),
            ),
          ),
          const SizedBox(height: 32),

          const Center(
            child: Text('ChristianMovies v1.0.0', style: TextStyle(color: AppColors.textMuted, fontSize: 11)),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }
}
