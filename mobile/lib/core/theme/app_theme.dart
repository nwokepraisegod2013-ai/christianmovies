import 'package:flutter/material.dart';

class AppColors {
  // Brand
  static const gold = Color(0xFFD4A843);
  static const goldLight = Color(0xFFF0C874);
  static const goldDark = Color(0xFFA07830);
  static const crimson = Color(0xFF8B1A1A);
  static const crimsonLight = Color(0xFFC0392B);

  // Backgrounds
  static const bgPrimary = Color(0xFF080808);
  static const bgSecondary = Color(0xFF0D0D0F);
  static const bgTertiary = Color(0xFF111115);
  static const bgCard = Color(0xFF0F0F13);
  static const bgGlass = Color(0xD0080808);

  // Glass
  static const glassLight = Color(0x0DFFFFFF);
  static const glassBorder = Color(0x14FFFFFF);
  static const glassBorderGold = Color(0x4DD4A843);

  // Text
  static const textPrimary = Color(0xFFF5F5F0);
  static const textSecondary = Color(0xFFA0A0A8);
  static const textMuted = Color(0xFF606068);
  static const textGold = Color(0xFFD4A843);

  // Semantic
  static const success = Color(0xFF4ADE80);
  static const error = Color(0xFFFF6B6B);
  static const warning = Color(0xFFFBBC05);
}

class AppFonts {
  static const display = 'Cinzel';
  static const body = 'Inter';
}

class AppTheme {
  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: AppColors.bgPrimary,
      primaryColor: AppColors.gold,

      colorScheme: const ColorScheme.dark(
        primary: AppColors.gold,
        primaryContainer: AppColors.goldDark,
        secondary: AppColors.crimson,
        secondaryContainer: AppColors.crimsonLight,
        surface: AppColors.bgSecondary,
        surfaceContainerHighest: AppColors.bgTertiary,
        error: AppColors.error,
        onPrimary: AppColors.bgPrimary,
        onSecondary: Colors.white,
        onSurface: AppColors.textPrimary,
        onError: Colors.white,
      ),

      // App Bar
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        scrolledUnderElevation: 0,
        foregroundColor: AppColors.textPrimary,
        titleTextStyle: TextStyle(
          fontFamily: AppFonts.display,
          fontSize: 18,
          fontWeight: FontWeight.w600,
          color: AppColors.textPrimary,
          letterSpacing: 0.5,
        ),
        iconTheme: IconThemeData(color: AppColors.textPrimary),
      ),

      // Bottom Navigation
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: Color(0xE6080808),
        selectedItemColor: AppColors.gold,
        unselectedItemColor: AppColors.textMuted,
        type: BottomNavigationBarType.fixed,
        elevation: 0,
        selectedLabelStyle: TextStyle(
          fontFamily: AppFonts.body,
          fontSize: 10,
          fontWeight: FontWeight.w600,
        ),
        unselectedLabelStyle: TextStyle(
          fontFamily: AppFonts.body,
          fontSize: 10,
        ),
      ),

      // Text
      textTheme: const TextTheme(
        displayLarge: TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 48, fontWeight: FontWeight.w900),
        displayMedium: TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 36, fontWeight: FontWeight.bold),
        displaySmall: TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 28, fontWeight: FontWeight.bold),
        headlineLarge: TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 24, fontWeight: FontWeight.w600),
        headlineMedium: TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 20, fontWeight: FontWeight.w600),
        headlineSmall: TextStyle(fontFamily: AppFonts.display, color: AppColors.textPrimary, fontSize: 16, fontWeight: FontWeight.w600),
        titleLarge: TextStyle(fontFamily: AppFonts.body, color: AppColors.textPrimary, fontSize: 18, fontWeight: FontWeight.w600),
        titleMedium: TextStyle(fontFamily: AppFonts.body, color: AppColors.textPrimary, fontSize: 15, fontWeight: FontWeight.w500),
        titleSmall: TextStyle(fontFamily: AppFonts.body, color: AppColors.textSecondary, fontSize: 13, fontWeight: FontWeight.w500),
        bodyLarge: TextStyle(fontFamily: AppFonts.body, color: AppColors.textPrimary, fontSize: 16, fontWeight: FontWeight.normal),
        bodyMedium: TextStyle(fontFamily: AppFonts.body, color: AppColors.textSecondary, fontSize: 14),
        bodySmall: TextStyle(fontFamily: AppFonts.body, color: AppColors.textMuted, fontSize: 12),
        labelLarge: TextStyle(fontFamily: AppFonts.body, color: AppColors.textPrimary, fontSize: 14, fontWeight: FontWeight.w600),
        labelSmall: TextStyle(fontFamily: AppFonts.body, color: AppColors.textMuted, fontSize: 11, letterSpacing: 0.08),
      ),

      // Input
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AppColors.glassLight,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: AppColors.glassBorder),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: AppColors.glassBorder),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: AppColors.gold, width: 1.5),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: AppColors.error),
        ),
        hintStyle: const TextStyle(color: AppColors.textMuted, fontFamily: AppFonts.body),
        labelStyle: const TextStyle(color: AppColors.textSecondary, fontFamily: AppFonts.body),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      ),

      // ElevatedButton (primary gold)
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.gold,
          foregroundColor: AppColors.bgPrimary,
          minimumSize: const Size(double.infinity, 50),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
          textStyle: const TextStyle(
            fontFamily: AppFonts.display,
            fontSize: 14,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.5,
          ),
          elevation: 0,
        ),
      ),

      // OutlinedButton (secondary glass)
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.textPrimary,
          minimumSize: const Size(double.infinity, 50),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
          side: const BorderSide(color: AppColors.glassBorder),
          textStyle: const TextStyle(
            fontFamily: AppFonts.display,
            fontSize: 14,
            fontWeight: FontWeight.w500,
          ),
        ),
      ),

      // Card
      cardTheme: CardThemeData(
        color: AppColors.bgCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: const BorderSide(color: AppColors.glassBorder),
        ),
      ),

      // Chip
      chipTheme: ChipThemeData(
        backgroundColor: AppColors.glassLight,
        selectedColor: const Color(0x26D4A843),
        labelStyle: const TextStyle(fontFamily: AppFonts.body, fontSize: 12, color: AppColors.textSecondary),
        side: const BorderSide(color: AppColors.glassBorder),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      ),

      // Divider
      dividerTheme: const DividerThemeData(
        color: AppColors.glassBorder,
        thickness: 1,
        space: 1,
      ),

      // Tab Bar
      tabBarTheme: const TabBarThemeData(
        labelColor: AppColors.gold,
        unselectedLabelColor: AppColors.textMuted,
        indicatorColor: AppColors.gold,
        labelStyle: TextStyle(fontFamily: AppFonts.display, fontSize: 13, fontWeight: FontWeight.w600),
        unselectedLabelStyle: TextStyle(fontFamily: AppFonts.body, fontSize: 13),
      ),

      // Snackbar
      snackBarTheme: SnackBarThemeData(
        backgroundColor: AppColors.bgSecondary,
        contentTextStyle: const TextStyle(color: AppColors.textPrimary, fontFamily: AppFonts.body),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        behavior: SnackBarBehavior.floating,
      ),

      // Progress Indicator
      progressIndicatorTheme: const ProgressIndicatorThemeData(
        color: AppColors.gold,
      ),

      // Slider
      sliderTheme: const SliderThemeData(
        activeTrackColor: AppColors.gold,
        inactiveTrackColor: AppColors.glassBorder,
        thumbColor: AppColors.gold,
        overlayColor: Color(0x26D4A843),
      ),
    );
  }
}

// ─── Glass Container Widget ────────────────────────────────────────────────────

class GlassContainer extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  final BorderRadius? borderRadius;
  final Color? borderColor;
  final double? blur;

  const GlassContainer({
    super.key,
    required this.child,
    this.padding,
    this.borderRadius,
    this.borderColor,
    this.blur,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.bgGlass,
        borderRadius: borderRadius ?? BorderRadius.circular(12),
        border: Border.all(
          color: borderColor ?? AppColors.glassBorder,
          width: 1,
        ),
        boxShadow: const [
          BoxShadow(
            color: Color(0x99000000),
            blurRadius: 32,
            offset: Offset(0, 8),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: borderRadius ?? BorderRadius.circular(12),
        child: Padding(
          padding: padding ?? const EdgeInsets.all(16),
          child: child,
        ),
      ),
    );
  }
}

// ─── Gold Gradient Text ────────────────────────────────────────────────────────

class GoldGradientText extends StatelessWidget {
  final String text;
  final TextStyle? style;
  final TextAlign? textAlign;

  const GoldGradientText(this.text, {super.key, this.style, this.textAlign});

  @override
  Widget build(BuildContext context) {
    return ShaderMask(
      blendMode: BlendMode.srcIn,
      shaderCallback: (bounds) => const LinearGradient(
        colors: [AppColors.goldLight, AppColors.gold, AppColors.goldDark],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(bounds),
      child: Text(text, style: style, textAlign: textAlign),
    );
  }
}
