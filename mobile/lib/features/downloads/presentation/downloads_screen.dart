import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';

class DownloadsScreen extends StatelessWidget {
  const DownloadsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      appBar: AppBar(
        title: const GoldGradientText('Downloads', style: TextStyle(fontFamily: AppFonts.display, fontSize: 20, fontWeight: FontWeight.bold)),
      ),
      body: const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.download_outlined, color: AppColors.textMuted, size: 64),
            SizedBox(height: 16),
            Text('No downloads yet', style: TextStyle(color: AppColors.textPrimary, fontSize: 18, fontWeight: FontWeight.w600)),
            SizedBox(height: 8),
            Text('Download movies to watch offline.\nPremium & Standard plans only.', style: TextStyle(color: AppColors.textMuted, fontSize: 13, height: 1.5), textAlign: TextAlign.center),
          ],
        ),
      ),
    );
  }
}
