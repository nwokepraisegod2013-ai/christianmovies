import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/providers/auth_providers.dart';
import '../../movies/providers/movies_providers.dart';

typedef StreamSessionParams = ({String contentId, String contentType});

final streamSessionProvider = FutureProvider.family<StreamSession, StreamSessionParams>(
  (ref, params) async {
    final dio = ref.read(dioProvider);
    final endpoint = params.contentType == 'episode'
        ? '/streaming/session/episode/${params.contentId}'
        : '/streaming/session/${params.contentId}';
    final res = await dio.get(endpoint);
    return StreamSession.fromJson(res.data['data']);
  },
);
