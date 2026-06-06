import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';

class PricingScreen extends StatefulWidget {
  const PricingScreen({super.key});
  @override
  State<PricingScreen> createState() => _PricingScreenState();
}

class _PricingScreenState extends State<PricingScreen> {
  bool _isYearly = false;

  final _plans = [
    {'name': 'Free', 'monthly': 0, 'yearly': 0, 'features': ['Free titles only', 'SD quality (480p)', '1 device', 'Ads'], 'popular': false, 'color': 0xFF606068},
    {'name': 'Standard', 'monthly': 1500, 'yearly': 14400, 'features': ['Full library', 'HD (1080p)', '3 devices', 'No ads', '10 downloads', 'New releases'], 'popular': true, 'color': 0xFFD4A843},
    {'name': 'Premium', 'monthly': 3000, 'yearly': 28800, 'features': ['Everything in Standard', '4K Ultra HD', '6 devices', 'Unlimited downloads', 'Watch parties', 'Priority support'], 'popular': false, 'color': 0xFFA07830},
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      appBar: AppBar(title: const Text('Choose Your Plan')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Text('Stream Faith.\nLive Truth.', style: TextStyle(fontFamily: AppFonts.display, fontSize: 28, fontWeight: FontWeight.bold, color: AppColors.textPrimary, height: 1.2), textAlign: TextAlign.center),
          const SizedBox(height: 8),
          const Text('Cancel anytime. No hidden fees.', style: TextStyle(color: AppColors.textMuted, fontSize: 13), textAlign: TextAlign.center),
          const SizedBox(height: 20),
          // Toggle
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text('Monthly', style: TextStyle(color: _isYearly ? AppColors.textMuted : AppColors.textPrimary, fontSize: 14)),
              const SizedBox(width: 10),
              Switch(value: _isYearly, onChanged: (v) => setState(() => _isYearly = v), activeColor: AppColors.gold),
              const SizedBox(width: 10),
              Text('Yearly', style: TextStyle(color: _isYearly ? AppColors.textPrimary : AppColors.textMuted, fontSize: 14)),
              const SizedBox(width: 6),
              if (_isYearly) Container(padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2), decoration: BoxDecoration(color: AppColors.gold.withOpacity(0.15), borderRadius: BorderRadius.circular(10), border: Border.all(color: AppColors.gold.withOpacity(0.3))), child: const Text('Save 20%', style: TextStyle(color: AppColors.gold, fontSize: 10, fontWeight: FontWeight.bold))),
            ],
          ),
          const SizedBox(height: 20),
          ..._plans.map((plan) {
            final price = _isYearly ? (plan['yearly'] as int) ~/ 12 : plan['monthly'] as int;
            final isPopular = plan['popular'] as bool;
            return Container(
              margin: const EdgeInsets.only(bottom: 16),
              decoration: BoxDecoration(
                color: AppColors.bgCard,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: isPopular ? AppColors.gold.withOpacity(0.5) : AppColors.glassBorder, width: isPopular ? 1.5 : 1),
                boxShadow: isPopular ? [BoxShadow(color: AppColors.gold.withOpacity(0.1), blurRadius: 20, spreadRadius: 2)] : null,
              ),
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (isPopular) Container(margin: const EdgeInsets.only(bottom: 10), padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3), decoration: BoxDecoration(color: AppColors.gold.withOpacity(0.15), borderRadius: BorderRadius.circular(10), border: Border.all(color: AppColors.gold.withOpacity(0.3))), child: const Text('⭐ Most Popular', style: TextStyle(color: AppColors.gold, fontSize: 11, fontWeight: FontWeight.w600))),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(plan['name'] as String, style: const TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 18, fontWeight: FontWeight.bold)),
                        price == 0 ? const Text('Free', style: TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 22, fontWeight: FontWeight.bold))
                          : Row(crossAxisAlignment: CrossAxisAlignment.end, children: [Text('₦${price.toString()}', style: const TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 22, fontWeight: FontWeight.bold)), const Text('/mo', style: TextStyle(color: AppColors.textMuted, fontSize: 12))]),
                      ],
                    ),
                    const SizedBox(height: 14),
                    ...(plan['features'] as List).map((f) => Padding(padding: const EdgeInsets.only(bottom: 8), child: Row(children: [Icon(Icons.check_circle_outline, color: Color(plan['color'] as int), size: 16), const SizedBox(width: 8), Text(f, style: const TextStyle(color: AppColors.textSecondary, fontSize: 13))]))),
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: price == 0
                        ? OutlinedButton(onPressed: () {}, child: const Text('Get Started Free'))
                        : ElevatedButton(onPressed: () {}, child: Text('Start 7-Day Free Trial')),
                    ),
                  ],
                ),
              ),
            );
          }),
        ],
      ),
    );
  }
}
