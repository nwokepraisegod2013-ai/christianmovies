'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  Settings, SkipBack, SkipForward, Subtitles, ChevronUp, Loader
} from 'lucide-react';
import { cn, formatPosition } from '@/lib/utils';
import { useWatchProgress } from '@/hooks/useWatchProgress';

interface VideoPlayerProps {
  contentId: string;
  contentType: 'movie' | 'episode';
  hlsUrl: string;
  title: string;
  initialPosition?: number;
  subtitleTracks?: { label: string; src: string; language: string }[];
  onEnded?: () => void;
  onError?: (err: Error) => void;
}

export function VideoPlayer({
  contentId,
  contentType,
  hlsUrl,
  title,
  initialPosition = 0,
  subtitleTracks = [],
  onEnded,
  onError,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [buffering, setBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialPosition);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [quality, setQuality] = useState<number>(-1); // -1 = auto
  const [qualities, setQualities] = useState<{ height: number; index: number }[]>([]);
  const [activeSubtitle, setActiveSubtitle] = useState<number>(-1);
  const [error, setError] = useState<string | null>(null);

  const { saveProgress } = useWatchProgress(contentId, contentType);

  // ─── HLS Init ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hlsUrl) return;

    // Cleanup previous
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 90,
        maxBufferLength: 30,
        startPosition: initialPosition,
        xhrSetup: (xhr) => {
          xhr.setRequestHeader('X-Client', 'web');
        },
      });

      hls.loadSource(hlsUrl);
      hls.attachMedia(video);
      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        const levels = data.levels.map((l, i) => ({ height: l.height, index: i })).reverse();
        setQualities(levels);
        setLoading(false);
        video.play().catch(() => setPlaying(false));
        setPlaying(true);
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        if (quality === -1) return; // auto mode, don't update UI
        setQuality(data.level);
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          const errMsg = `Playback error: ${data.type}`;
          setError(errMsg);
          onError?.(new Error(errMsg));
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native HLS (Safari)
      video.src = hlsUrl;
      video.currentTime = initialPosition;
      setLoading(false);
    } else {
      setError('Your browser does not support video playback.');
    }

    return () => {
      hlsRef.current?.destroy();
    };
  }, [hlsUrl, initialPosition]);

  // ─── Video Event Listeners ─────────────────────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      // Save progress every 10 seconds
      if (Math.round(video.currentTime) % 10 === 0) {
        saveProgress(video.currentTime, video.duration);
      }
    };

    const onDurationChange = () => setDuration(video.duration);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onWaiting = () => setBuffering(true);
    const onCanPlay = () => setBuffering(false);
    const onEnded = () => {
      saveProgress(video.duration, video.duration);
      onEnded?.();
    };
    const onVolumeChange = () => {
      setVolume(video.volume);
      setMuted(video.muted);
    };

    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('durationchange', onDurationChange);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('ended', onEnded);
    video.addEventListener('volumechange', onVolumeChange);

    return () => {
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('durationchange', onDurationChange);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('volumechange', onVolumeChange);
    };
  }, [saveProgress, onEnded]);

  // ─── Fullscreen ────────────────────────────────────────────────────────────
  useEffect(() => {
    const onFSChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFSChange);
    return () => document.removeEventListener('fullscreenchange', onFSChange);
  }, []);

  // ─── Keyboard Controls ─────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const video = videoRef.current;
      if (!video || e.target instanceof HTMLInputElement) return;
      showControlsTemporarily();

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          video.currentTime = Math.min(video.duration, video.currentTime + 10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          video.volume = Math.min(1, video.volume + 0.1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          video.volume = Math.max(0, video.volume - 0.1);
          break;
        case 'm':
          video.muted = !video.muted;
          break;
        case 'f':
          toggleFullscreen();
          break;
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ─── Controls Visibility ───────────────────────────────────────────────────
  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 3000);
  }, [playing]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play();
    else video.pause();
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) await container.requestFullscreen();
    else await document.exitFullscreen();
  }, []);

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const time = (Number(e.target.value) / 100) * video.duration;
    video.currentTime = time;
    setCurrentTime(time);
  }, []);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const v = Number(e.target.value) / 100;
    video.volume = v;
    video.muted = v === 0;
  }, []);

  const setQualityLevel = useCallback((levelIndex: number) => {
    if (!hlsRef.current) return;
    hlsRef.current.currentLevel = levelIndex;
    setQuality(levelIndex);
    setShowSettings(false);
  }, []);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (error) {
    return (
      <div className="w-full aspect-video bg-[#0d0d0f] rounded-xl flex flex-col items-center justify-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[rgba(192,57,43,0.15)] flex items-center justify-center">
          <Play className="w-6 h-6 text-[#ff6b6b]" />
        </div>
        <p className="text-[#ff6b6b] font-medium">{error}</p>
        <button
          onClick={() => { setError(null); setLoading(true); }}
          className="btn-primary text-sm"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="player-container relative select-none"
      style={{ aspectRatio: '16/9' }}
      onMouseMove={showControlsTemporarily}
      onMouseLeave={() => playing && setShowControls(false)}
      onClick={togglePlay}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain bg-black"
        playsInline
        crossOrigin="anonymous"
        aria-label={`Now playing: ${title}`}
      >
        {subtitleTracks.map((track, i) => (
          <track
            key={i}
            kind="subtitles"
            src={track.src}
            srcLang={track.language}
            label={track.label}
            default={i === activeSubtitle}
          />
        ))}
      </video>

      {/* Loading / Buffering Spinner */}
      {(loading || buffering) && (
        <div className="absolute inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.4)]">
          <Loader className="w-10 h-10 text-[#D4A843] animate-spin" />
        </div>
      )}

      {/* Controls Overlay */}
      <div
        className={cn(
          'absolute inset-0 flex flex-col justify-between transition-opacity duration-300',
          showControls || !playing ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="p-4 bg-gradient-to-b from-[rgba(0,0,0,0.7)] to-transparent">
          <h2 className="font-display text-sm font-medium text-[#F5F5F0] truncate max-w-sm">
            {title}
          </h2>
        </div>

        {/* Center Play Button (only when paused) */}
        {!playing && !loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={togglePlay}
              className="w-16 h-16 glass rounded-full flex items-center justify-center border border-[rgba(212,168,67,0.3)] hover:bg-[rgba(212,168,67,0.1)] transition-all"
            >
              <Play className="w-7 h-7 text-[#D4A843] fill-current ml-1" />
            </button>
          </div>
        )}

        {/* Bottom Controls */}
        <div className="p-3 sm:p-4 bg-gradient-to-t from-[rgba(0,0,0,0.85)] to-transparent">
          {/* Progress Bar */}
          <div className="relative group/seek mb-3">
            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={progress}
              onChange={handleSeek}
              className="w-full h-1 appearance-none bg-[rgba(255,255,255,0.2)] rounded-full cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#D4A843]
                [&::-webkit-slider-thumb]:opacity-0 group-hover/seek:[&::-webkit-slider-thumb]:opacity-100
                [&::-webkit-slider-thumb]:transition-opacity"
              style={{
                background: `linear-gradient(to right, #D4A843 ${progress}%, rgba(255,255,255,0.2) ${progress}%)`,
              }}
              aria-label="Seek"
            />
          </div>

          {/* Control Buttons */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="player-btn"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
            </button>

            {/* Skip Back */}
            <button
              onClick={() => { const v = videoRef.current; if (v) v.currentTime -= 10; }}
              className="player-btn"
              aria-label="Skip back 10 seconds"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            {/* Skip Forward */}
            <button
              onClick={() => { const v = videoRef.current; if (v) v.currentTime += 10; }}
              className="player-btn"
              aria-label="Skip forward 10 seconds"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1.5 group/vol">
              <button
                onClick={() => { const v = videoRef.current; if (v) v.muted = !v.muted; }}
                className="player-btn"
                aria-label={muted ? 'Unmute' : 'Mute'}
              >
                {muted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={muted ? 0 : Math.round(volume * 100)}
                onChange={handleVolumeChange}
                className="w-0 group-hover/vol:w-20 transition-all duration-200 overflow-hidden h-1 appearance-none cursor-pointer rounded-full"
                style={{
                  background: `linear-gradient(to right, #D4A843 ${muted ? 0 : volume * 100}%, rgba(255,255,255,0.2) ${muted ? 0 : volume * 100}%)`,
                }}
                aria-label="Volume"
              />
            </div>

            {/* Time */}
            <span className="text-xs text-[#A0A0A8] font-mono ml-1 hidden sm:block">
              {formatPosition(currentTime)} / {formatPosition(duration)}
            </span>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Subtitles */}
            {subtitleTracks.length > 0 && (
              <button
                onClick={() => {
                  const video = videoRef.current;
                  if (!video) return;
                  const next = activeSubtitle === -1 ? 0 : -1;
                  setActiveSubtitle(next);
                  Array.from(video.textTracks).forEach((t, i) => {
                    t.mode = i === next ? 'showing' : 'hidden';
                  });
                }}
                className={cn('player-btn', activeSubtitle >= 0 && 'text-[#D4A843]')}
                aria-label="Toggle subtitles"
              >
                <Subtitles className="w-4 h-4" />
              </button>
            )}

            {/* Settings */}
            <div className="relative">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="player-btn"
                aria-label="Settings"
              >
                <Settings className="w-4 h-4" />
              </button>

              {showSettings && (
                <div className="absolute bottom-full right-0 mb-2 w-44 glass rounded-xl overflow-hidden border border-[rgba(255,255,255,0.08)] z-20">
                  <p className="px-3 py-2 text-xs font-semibold text-[#606068] uppercase tracking-wider border-b border-[rgba(255,255,255,0.06)]">
                    Quality
                  </p>
                  <button
                    onClick={() => setQualityLevel(-1)}
                    className={cn(
                      'flex items-center justify-between w-full px-3 py-2 text-sm transition-colors',
                      quality === -1 ? 'text-[#D4A843]' : 'text-[#A0A0A8] hover:text-[#F5F5F0] hover:bg-[rgba(255,255,255,0.05)]',
                    )}
                  >
                    Auto
                    {quality === -1 && <span className="w-1.5 h-1.5 bg-[#D4A843] rounded-full" />}
                  </button>
                  {qualities.map(({ height, index }) => (
                    <button
                      key={index}
                      onClick={() => setQualityLevel(index)}
                      className={cn(
                        'flex items-center justify-between w-full px-3 py-2 text-sm transition-colors',
                        quality === index ? 'text-[#D4A843]' : 'text-[#A0A0A8] hover:text-[#F5F5F0] hover:bg-[rgba(255,255,255,0.05)]',
                      )}
                    >
                      {height}p{height >= 1080 ? ' HD' : height >= 4000 ? ' 4K' : ''}
                      {quality === index && <span className="w-1.5 h-1.5 bg-[#D4A843] rounded-full" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="player-btn"
              aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {fullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .player-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 2rem;
          height: 2rem;
          border-radius: 6px;
          color: rgba(240, 240, 240, 0.85);
          background: transparent;
          border: none;
          cursor: pointer;
          transition: color 0.15s, background 0.15s;
        }
        .player-btn:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}
