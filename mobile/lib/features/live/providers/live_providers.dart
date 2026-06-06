import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/providers/auth_providers.dart';

final liveStreamsProvider = FutureProvider<List<dynamic>>((ref) async {
  final dio = ref.read(dioProvider);
  try {
    final res = await dio.get('/live');
    return (res.data['data'] ?? []) as List;
  } catch (_) {
    return [];
  }
});
