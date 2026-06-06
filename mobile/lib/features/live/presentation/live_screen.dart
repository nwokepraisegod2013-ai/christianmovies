import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';
import '../providers/live_providers.dart';

class LiveScreen extends ConsumerWidget {
  const LiveScreen({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final liveAsync = ref.watch(liveStreamsProvider);
    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      appBar: AppBar(
        title: const GoldGradientText('Live', style: TextStyle(fontFamily: AppFonts.display, fontSize: 20, fontWeight: FontWeight.bold)),
      ),
      body: liveAsync.when(
        data: (streams) => streams.isEmpty
          ? const Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [Icon(Icons.live_tv_outlined, color: AppColors.textMuted, size: 64), SizedBox(height: 16), Text('No live streams right now', style: TextStyle(color: AppColors.textMuted, fontSize: 16)), SizedBox(height: 8), Text('Check back soon for live church services and crusades', style: TextStyle(color: AppColors.textMuted, fontSize: 13), textAlign: TextAlign.center)]))
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: streams.length,
              itemBuilder: (context, i) {
                final s = streams[i];
                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  decoration: BoxDecoration(color: AppColors.bgCard, borderRadius: BorderRadius.circular(14), border: Border.all(color: AppColors.glassBorder)),
                  child: ListTile(
                    contentPadding: const EdgeInsets.all(12),
                    leading: Container(width: 56, height: 56, decoration: BoxDecoration(color: AppColors.bgTertiary, borderRadius: BorderRadius.circular(10)), child: const Icon(Icons.live_tv, color: AppColors.textMuted)),
                    title: Text(s['title'] ?? '', style: const TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w600, fontSize: 14)),
                    subtitle: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [const SizedBox(height: 4), Row(children: [Container(padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2), decoration: BoxDecoration(color: Colors.red, borderRadius: BorderRadius.circular(4)), child: const Row(mainAxisSize: MainAxisSize.min, children: [Icon(Icons.circle, color: Colors.white, size: 6), SizedBox(width: 4), Text('LIVE', style: TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold))])), const SizedBox(width: 8), Text('${s['viewerCount'] ?? 0} watching', style: const TextStyle(color: AppColors.textMuted, fontSize: 11))])]),
                    trailing: ElevatedButton(onPressed: () {}, style: ElevatedButton.styleFrom(minimumSize: const Size(70, 32), padding: const EdgeInsets.symmetric(horizontal: 10), textStyle: const TextStyle(fontSize: 11)), child: const Text('Watch')),
                  ),
                );
              },
            ),
        loading: () => const Center(child: CircularProgressIndicator(color: AppColors.gold)),
        error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: AppColors.error))),
      ),
    );
  }
}
