import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:video_player/video_player.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../providers/stream_providers.dart';

class PlayerScreen extends ConsumerStatefulWidget {
  final String contentId;
  final String contentType;
  final String title;
  final int initialPosition;

  const PlayerScreen({
    super.key,
    required this.contentId,
    required this.contentType,
    required this.title,
    this.initialPosition = 0,
  });

  @override
  ConsumerState<PlayerScreen> createState() => _PlayerScreenState();
}

class _PlayerScreenState extends ConsumerState<PlayerScreen>
    with TickerProviderStateMixin {
  VideoPlayerController? _controller;
  bool _showControls = true;
  bool _isFullscreen = false;
  bool _isBuffering = false;
  Duration _position = Duration.zero;
  Duration _duration = Duration.zero;
  double _volume = 1.0;
  bool _isMuted = false;
  late AnimationController _controlsFadeController;

  @override
  void initState() {
    super.initState();
    _controlsFadeController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 300),
      value: 1.0,
    );
    _forceFullscreen();
  }

  void _forceFullscreen() {
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
    SystemChrome.setPreferredOrientations([
      DeviceOrientation.landscapeLeft,
      DeviceOrientation.landscapeRight,
      DeviceOrientation.portraitUp,
    ]);
  }

  @override
  void dispose() {
    _controller?.dispose();
    _controlsFadeController.dispose();
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
    super.dispose();
  }

  void _initPlayer(String hlsUrl) {
    _controller = VideoPlayerController.networkUrl(Uri.parse(hlsUrl))
      ..initialize().then((_) {
        if (!mounted) return;
        setState(() {
          _duration = _controller!.value.duration;
        });
        if (widget.initialPosition > 0) {
          _controller!.seekTo(Duration(seconds: widget.initialPosition));
        }
        _controller!.play();
        setState(() {});
      });

    _controller!.addListener(_onVideoUpdate);
  }

  void _onVideoUpdate() {
    if (!mounted || _controller == null) return;
    final value = _controller!.value;
    setState(() {
      _position = value.position;
      _duration = value.duration;
      _isBuffering = value.isBuffering;
    });
  }

  void _togglePlay() {
    if (_controller == null) return;
    setState(() {
      _controller!.value.isPlaying ? _controller!.pause() : _controller!.play();
    });
    _showControlsTemporarily();
  }

  void _showControlsTemporarily() {
    setState(() => _showControls = true);
    _controlsFadeController.value = 1.0;
    Future.delayed(const Duration(seconds: 4), () {
      if (mounted && _controller?.value.isPlaying == true) {
        _controlsFadeController.reverse().then((_) {
          if (mounted) setState(() => _showControls = false);
        });
      }
    });
  }

  void _seekTo(double ratio) {
    final target = Duration(
      milliseconds: (_duration.inMilliseconds * ratio).round(),
    );
    _controller?.seekTo(target);
    _showControlsTemporarily();
  }

  void _skipSeconds(int seconds) {
    if (_controller == null) return;
    final newPos = _position + Duration(seconds: seconds);
    _controller!.seekTo(newPos.clamp(Duration.zero, _duration));
    _showControlsTemporarily();
  }

  String _formatDuration(Duration d) {
    final h = d.inHours;
    final m = d.inMinutes.remainder(60).toString().padLeft(2, '0');
    final s = d.inSeconds.remainder(60).toString().padLeft(2, '0');
    return h > 0 ? '$h:$m:$s' : '$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    final sessionAsync = ref.watch(
      streamSessionProvider((contentId: widget.contentId, contentType: widget.contentType)),
    );

    return Scaffold(
      backgroundColor: Colors.black,
      body: sessionAsync.when(
        data: (session) {
          if (_controller == null && session.hlsManifestUrl.isNotEmpty) {
            WidgetsBinding.instance.addPostFrameCallback(
              (_) => _initPlayer(session.hlsManifestUrl),
            );
          }

          return _controller?.value.isInitialized == true
              ? _buildPlayer()
              : _buildLoading();
        },
        loading: () => _buildLoading(),
        error: (err, _) => _buildError(err.toString()),
      ),
    );
  }

  Widget _buildPlayer() {
    final ctrl = _controller!;
    final progress = _duration.inMilliseconds > 0
        ? _position.inMilliseconds / _duration.inMilliseconds
        : 0.0;

    return GestureDetector(
      onTap: () {
        if (_showControls) {
          setState(() => _showControls = false);
        } else {
          _showControlsTemporarily();
        }
      },
      child: Stack(
        children: [
          // Video
          Center(
            child: AspectRatio(
              aspectRatio: ctrl.value.aspectRatio,
              child: VideoPlayer(ctrl),
            ),
          ),

          // Buffering indicator
          if (_isBuffering)
            const Center(
              child: CircularProgressIndicator(
                color: AppColors.gold,
                strokeWidth: 2,
              ),
            ),

          // Controls overlay
          AnimatedOpacity(
            opacity: _showControls ? 1.0 : 0.0,
            duration: const Duration(milliseconds: 200),
            child: Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Color(0xCC000000),
                    Colors.transparent,
                    Colors.transparent,
                    Color(0xCC000000),
                  ],
                  stops: [0.0, 0.25, 0.75, 1.0],
                ),
              ),
              child: SafeArea(
                child: Column(
                  children: [
                    // Top bar
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      child: Row(
                        children: [
                          IconButton(
                            icon: const Icon(Icons.arrow_back, color: Colors.white),
                            onPressed: () => context.pop(),
                          ),
                          Expanded(
                            child: Text(
                              widget.title,
                              style: const TextStyle(
                                fontFamily: AppFonts.display,
                                color: Colors.white,
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                              ),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          IconButton(
                            icon: Icon(
                              _isMuted ? Icons.volume_off : Icons.volume_up,
                              color: Colors.white,
                            ),
                            onPressed: () {
                              setState(() {
                                _isMuted = !_isMuted;
                                ctrl.setVolume(_isMuted ? 0 : _volume);
                              });
                            },
                          ),
                        ],
                      ),
                    ),

                    const Spacer(),

                    // Center controls
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        // Skip back
                        IconButton(
                          iconSize: 40,
                          icon: const Icon(Icons.replay_10, color: Colors.white),
                          onPressed: () => _skipSeconds(-10),
                        ),
                        const SizedBox(width: 32),

                        // Play/Pause
                        GestureDetector(
                          onTap: _togglePlay,
                          child: Container(
                            width: 64,
                            height: 64,
                            decoration: BoxDecoration(
                              color: AppColors.gold,
                              borderRadius: BorderRadius.circular(32),
                              boxShadow: [
                                BoxShadow(
                                  color: AppColors.gold.withOpacity(0.4),
                                  blurRadius: 20,
                                  spreadRadius: 2,
                                ),
                              ],
                            ),
                            child: Icon(
                              ctrl.value.isPlaying ? Icons.pause : Icons.play_arrow,
                              color: AppColors.bgPrimary,
                              size: 32,
                            ),
                          ),
                        ),

                        const SizedBox(width: 32),

                        // Skip forward
                        IconButton(
                          iconSize: 40,
                          icon: const Icon(Icons.forward_10, color: Colors.white),
                          onPressed: () => _skipSeconds(10),
                        ),
                      ],
                    ),

                    const Spacer(),

                    // Bottom controls
                    Padding(
                      padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                      child: Column(
                        children: [
                          // Progress
                          Row(
                            children: [
                              Text(
                                _formatDuration(_position),
                                style: const TextStyle(
                                  color: AppColors.textSecondary,
                                  fontSize: 11,
                                  fontFamily: AppFonts.body,
                                ),
                              ),
                              Expanded(
                                child: Padding(
                                  padding: const EdgeInsets.symmetric(horizontal: 12),
                                  child: SliderTheme(
                                    data: const SliderThemeData(
                                      activeTrackColor: AppColors.gold,
                                      inactiveTrackColor: Color(0x44FFFFFF),
                                      thumbColor: AppColors.gold,
                                      thumbShape: RoundSliderThumbShape(enabledThumbRadius: 6),
                                      trackHeight: 3,
                                      overlayShape: RoundSliderOverlayShape(overlayRadius: 12),
                                      overlayColor: Color(0x26D4A843),
                                    ),
                                    child: Slider(
                                      value: progress.clamp(0.0, 1.0),
                                      onChanged: _seekTo,
                                    ),
                                  ),
                                ),
                              ),
                              Text(
                                _formatDuration(_duration),
                                style: const TextStyle(
                                  color: AppColors.textSecondary,
                                  fontSize: 11,
                                  fontFamily: AppFonts.body,
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLoading() {
    return const Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          CircularProgressIndicator(color: AppColors.gold, strokeWidth: 2),
          SizedBox(height: 16),
          Text(
            'Loading stream…',
            style: TextStyle(color: AppColors.textMuted, fontFamily: AppFonts.body),
          ),
        ],
      ),
    );
  }

  Widget _buildError(String message) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.error_outline, color: AppColors.error, size: 48),
          const SizedBox(height: 12),
          const Text(
            'Unable to load video',
            style: TextStyle(color: AppColors.textPrimary, fontFamily: AppFonts.display, fontSize: 18),
          ),
          const SizedBox(height: 8),
          Text(
            message,
            style: const TextStyle(color: AppColors.textMuted, fontSize: 12),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          ElevatedButton(
            onPressed: () => ref.invalidate(
              streamSessionProvider((contentId: widget.contentId, contentType: widget.contentType)),
            ),
            child: const Text('Retry'),
          ),
        ],
      ),
    );
  }
}
