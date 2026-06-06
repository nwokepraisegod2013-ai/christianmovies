import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Constants ─────────────────────────────────────────────────────────────────
const _baseUrl = 'https://api.christianmovies.com/v1';
const _storage = FlutterSecureStorage(
  aOptions: AndroidOptions(encryptedSharedPreferences: true),
  iOptions: IOSOptions(accessibility: KeychainAccessibility.first_unlock),
);

// ─── Dio Instance Provider ────────────────────────────────────────────────────
final dioProvider = Provider<Dio>((ref) {
  final dio = Dio(BaseOptions(
    baseUrl: _baseUrl,
    connectTimeout: const Duration(seconds: 30),
    receiveTimeout: const Duration(seconds: 60),
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Client': 'mobile',
    },
  ));

  // Auth interceptor
  dio.interceptors.add(InterceptorsWrapper(
    onRequest: (options, handler) async {
      final token = await _storage.read(key: 'access_token');
      if (token != null) {
        options.headers['Authorization'] = 'Bearer $token';
      }
      return handler.next(options);
    },
    onError: (error, handler) async {
      if (error.response?.statusCode == 401) {
        // Attempt token refresh
        try {
          final refreshToken = await _storage.read(key: 'refresh_token');
          if (refreshToken == null) {
            return handler.reject(error);
          }
          final response = await Dio().post('$_baseUrl/auth/refresh', data: {'refreshToken': refreshToken});
          final newToken = response.data['data']['accessToken'];
          await _storage.write(key: 'access_token', value: newToken);
          error.requestOptions.headers['Authorization'] = 'Bearer $newToken';
          return handler.resolve(await dio.fetch(error.requestOptions));
        } catch (_) {
          await _storage.deleteAll();
          return handler.reject(error);
        }
      }
      return handler.next(error);
    },
  ));

  // Logging (debug only)
  dio.interceptors.add(LogInterceptor(
    requestBody: false,
    responseBody: false,
    logPrint: (obj) => debugPrint('[$_baseUrl] $obj'),
  ));

  return dio;
});

// ─── Auth State ────────────────────────────────────────────────────────────────

class AuthState {
  final bool isLoggedIn;
  final bool isOnboarded;
  final String? userId;
  final String? accessToken;

  const AuthState({
    this.isLoggedIn = false,
    this.isOnboarded = false,
    this.userId,
    this.accessToken,
  });

  AuthState copyWith({bool? isLoggedIn, bool? isOnboarded, String? userId, String? accessToken}) =>
      AuthState(
        isLoggedIn: isLoggedIn ?? this.isLoggedIn,
        isOnboarded: isOnboarded ?? this.isOnboarded,
        userId: userId ?? this.userId,
        accessToken: accessToken ?? this.accessToken,
      );
}

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier() : super(const AuthState()) {
    _init();
  }

  Future<void> _init() async {
    final token = await _storage.read(key: 'access_token');
    final onboarded = await _storage.read(key: 'onboarded');
    state = state.copyWith(
      isLoggedIn: token != null,
      isOnboarded: onboarded == 'true',
      accessToken: token,
    );
  }

  Future<void> login(String email, String password, Dio dio) async {
    final res = await dio.post('/auth/login', data: {'email': email, 'password': password});
    final data = res.data['data'];
    await _storage.write(key: 'access_token', value: data['accessToken']);
    await _storage.write(key: 'refresh_token', value: data['refreshToken']);
    state = state.copyWith(isLoggedIn: true, accessToken: data['accessToken'], userId: data['user']['id']);
  }

  Future<void> register(String email, String password, String firstName, String lastName, Dio dio) async {
    final res = await dio.post('/auth/register', data: {
      'email': email, 'password': password, 'firstName': firstName, 'lastName': lastName,
    });
    final data = res.data['data'];
    await _storage.write(key: 'access_token', value: data['accessToken']);
    await _storage.write(key: 'refresh_token', value: data['refreshToken']);
    state = state.copyWith(isLoggedIn: true, accessToken: data['accessToken'], userId: data['user']['id']);
  }

  Future<void> logout(Dio dio) async {
    try {
      final rt = await _storage.read(key: 'refresh_token');
      await dio.post('/auth/logout', data: {'refreshToken': rt});
    } catch (_) {}
    await _storage.deleteAll();
    state = const AuthState(isOnboarded: true);
  }

  Future<void> completeOnboarding() async {
    await _storage.write(key: 'onboarded', value: 'true');
    state = state.copyWith(isOnboarded: true);
  }
}

final authStateProvider = StateNotifierProvider<AuthNotifier, AuthState>(
  (ref) => AuthNotifier(),
);

// ─── Debug print ──────────────────────────────────────────────────────────────
void debugPrint(String msg) {
  // ignore: avoid_print
  print(msg);
}
