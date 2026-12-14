import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Minus,
  Music2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { parseSpotifyUrl } from '../data/defaultBirthdayData';
import { AudioPlaylistItem, ThemePalette } from '../types/birthday';

interface SpotifyEmbedController {
  play: () => void;
  pause: () => void;
  loadUri: (uri: string) => void;
  addListener?: (
    event: string,
    callback: (event: { data?: { isPaused?: boolean } }) => void
  ) => void;
  destroy?: () => void;
}

interface SpotifyIFrameAPI {
  createController: (
    element: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number; theme?: string },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIFrameAPI) => void;
    __spotifyIFrameApi?: SpotifyIFrameAPI;
  }
}

function SpotifyEmbedPlayer({
  uri,
  embedUrl,
  isDarkTheme,
  autoPlaySignal,
  onPlaybackChange,
}: {
  uri: string;
  embedUrl: string;
  isDarkTheme: boolean;
  autoPlaySignal: number;
  onPlaybackChange: (playing: boolean) => void;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const onPlaybackChangeRef = useRef(onPlaybackChange);
  onPlaybackChangeRef.current = onPlaybackChange;
  const [apiReady, setApiReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const mountController = (api: SpotifyIFrameAPI) => {
      if (cancelled || !hostRef.current) return;
      hostRef.current.innerHTML = '';
      const target = document.createElement('div');
      hostRef.current.appendChild(target);

      api.createController(
        target,
        {
          uri,
          width: '100%',
          height: 152,
          theme: isDarkTheme ? 'dark' : 'light',
        },
        (controller) => {
          if (cancelled) {
            controller.destroy?.();
            return;
          }
          controllerRef.current = controller;
          setApiReady(true);
          controller.addListener?.('playback_update', (e) => {
            if (typeof e?.data?.isPaused === 'boolean') {
              onPlaybackChangeRef.current(!e.data.isPaused);
            }
          });
          if (autoPlaySignal > 0) {
            try {
              controller.play();
            } catch {
              // Browser or Spotify may still require direct click inside widget
            }
          }
        }
      );
    };

    if (window.__spotifyIFrameApi) {
      mountController(window.__spotifyIFrameApi);
    } else {
      const prevReady = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = (api: SpotifyIFrameAPI) => {
        window.__spotifyIFrameApi = api;
        prevReady?.(api);
        mountController(api);
      };

      if (!document.querySelector('script[data-spotify-iframe-api="true"]')) {
        const script = document.createElement('script');
        script.src = 'https://open.spotify.com/embed/iframe-api/v1';
        script.async = true;
        script.dataset.spotifyIframeApi = 'true';
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      controllerRef.current?.destroy?.();
      controllerRef.current = null;
      setApiReady(false);
    };
  }, [uri, isDarkTheme]);

  useEffect(() => {
    if (autoPlaySignal > 0 && controllerRef.current) {
      try {
        controllerRef.current.play();
      } catch {
        // Ignore if blocked
      }
    }
  }, [autoPlaySignal]);

  return (
    <div className="overflow-hidden rounded-xl">
      <div ref={hostRef} className={apiReady ? 'w-full' : 'hidden'} />
      {!apiReady && (
        <iframe
          title="Pemutar Spotify"
          src={embedUrl}
          width="100%"
          height={152}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="eager"
          className="border-0 block w-full"
        />
      )}
    </div>
  );
}

interface FloatingMusicBarProps {
  audioPlaylist: AudioPlaylistItem[];
  currentPlaylistIndex: number;
  playlistError: string;
  spotifyUrl: string;
  themePalette: ThemePalette;
  musicVolume: number;
  isLooping: boolean;
  isPlaying: boolean;
  isConfirmedPlaying: boolean;
  pendingAutoPlay: boolean;
  expandSignal: number;
  onTogglePlay: () => void;
  onPlayPlaylistIndex: (index: number) => void;
  onNextPlaylist: () => void;
  onPrevPlaylist: () => void;
  onChangeVolume: (vol: number) => void;
  onToggleLoop: () => void;
}

export function FloatingMusicBar({
  audioPlaylist,
  currentPlaylistIndex,
  playlistError,
  spotifyUrl,
  themePalette,
  musicVolume,
  isLooping,
  isPlaying,
  isConfirmedPlaying,
  pendingAutoPlay,
  expandSignal,
  onTogglePlay,
  onPlayPlaylistIndex,
  onNextPlaylist,
  onPrevPlaylist,
  onChangeVolume,
  onToggleLoop,
}: FloatingMusicBarProps) {
  const [expanded, setExpanded] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [spotifyPlaying, setSpotifyPlaying] = useState(false);
  const prevExpandSignalRef = useRef(0);
  const prevConfirmedPlayingRef = useRef(false);

  const hasPlaylist = audioPlaylist.length > 0;
  const isDarkTheme = themePalette === 'midnight-blue' || themePalette === 'midnight-gold';
  const parsedSpotify = useMemo(
    () => parseSpotifyUrl(spotifyUrl, isDarkTheme),
    [spotifyUrl, isDarkTheme]
  );

  useEffect(() => {
    if (!parsedSpotify) {
      setSpotifyPlaying(false);
    }
  }, [parsedSpotify]);

  useEffect(() => {
    if (expandSignal > prevExpandSignalRef.current) {
      prevExpandSignalRef.current = expandSignal;
      if (hasPlaylist || parsedSpotify) {
        setMinimized(false);
        setExpanded(true);
      }
    }
  }, [expandSignal, hasPlaylist, parsedSpotify]);

  useEffect(() => {
    if (playlistError) {
      setMinimized(false);
      setExpanded(true);
    }
  }, [playlistError]);

  const confirmedPlaying = isConfirmedPlaying || (Boolean(parsedSpotify) && spotifyPlaying);
  const visualIsPlaying = isPlaying || (Boolean(parsedSpotify) && spotifyPlaying);

  useEffect(() => {
    if (confirmedPlaying && !prevConfirmedPlayingRef.current) {
      setExpanded(false);
      setMinimized(true);
    }
    prevConfirmedPlayingRef.current = confirmedPlaying;
  }, [confirmedPlaying]);

  if (!hasPlaylist && !parsedSpotify) {
    return null;
  }

  const currentSong = audioPlaylist[currentPlaylistIndex] || audioPlaylist[0];
  const trackTitle =
    hasPlaylist && currentSong
      ? currentSong.title
      : 'Lagu Spotify';

  const isPanelVisible = !minimized && expanded;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 max-w-[calc(100vw-2rem)]">
      {/* Keep panel mounted when Spotify is active so minimizing does not stop Spotify playback */}
      {(isPanelVisible || Boolean(parsedSpotify)) && (
        <div
          aria-hidden={!isPanelVisible}
          className={`w-[330px] max-w-[calc(100vw-2rem)] rounded-2xl border p-4 shadow-2xl backdrop-blur-md space-y-3.5 transition-all duration-200 ${
            isPanelVisible
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'fixed -left-[9999px] bottom-0 opacity-0 pointer-events-none'
          }`}
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 95%, transparent)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-primary)',
          }}
        >
          <div
            className="flex items-center justify-between border-b pb-2"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Music2 className="h-3.5 w-3.5" style={{ color: 'var(--accent-highlight)' }} aria-hidden="true" />
              <span>Pemutar Musik</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Lipat panel ke bar ringkas"
                title="Lipat panel"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-black/10 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  setMinimized(true);
                }}
                aria-label="Minimize panel musik ke pojok"
                title="Minimize"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-black/10 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {hasPlaylist && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                    Playlist Lagu ({audioPlaylist.length})
                  </p>
                  <p className="truncate text-sm font-semibold">{trackTitle}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {audioPlaylist.length > 1 && (
                    <button
                      type="button"
                      onClick={onPrevPlaylist}
                      aria-label="Lagu sebelumnya"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <SkipBack className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    data-music-toggle="true"
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
                  </button>
                  {audioPlaylist.length > 1 && (
                    <button
                      type="button"
                      onClick={onNextPlaylist}
                      aria-label="Lagu berikutnya"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {playlistError && (
                <p className="text-[11px] text-rose-400 leading-relaxed">{playlistError}</p>
              )}

              {/* Compact Scrollable Playlist Items */}
              <div className="max-h-[165px] overflow-y-auto space-y-1.5 pr-0.5">
                {audioPlaylist.map((song, idx) => {
                  const isActive = currentPlaylistIndex === idx;
                  return (
                    <button
                      key={song.id}
                      type="button"
                      onClick={() => onPlayPlaylistIndex(idx)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer"
                      style={{
                        backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                        borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-hairline)',
                      }}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="font-mono-tabular text-[11px]"
                          style={{ color: isActive ? 'var(--accent-highlight)' : 'var(--text-muted)' }}
                        >
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="truncate font-medium">{song.title}</span>
                      </div>
                      {isActive && isPlaying ? (
                        <div className="flex h-3 items-end gap-0.5 shrink-0" aria-hidden="true">
                          <span className="h-3 w-0.5 rounded-full animate-eq-1" style={{ backgroundColor: 'var(--accent-highlight)' }} />
                          <span className="h-3 w-0.5 rounded-full animate-eq-2" style={{ backgroundColor: 'var(--accent-highlight)' }} />
                          <span className="h-3 w-0.5 rounded-full animate-eq-3" style={{ backgroundColor: 'var(--accent-highlight)' }} />
                        </div>
                      ) : (
                        <Play className="h-3 w-3 shrink-0" style={{ color: 'var(--text-muted)' }} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Volume & Loop Row */}
              <div className="flex items-center justify-between gap-3 border-t pt-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="flex flex-1 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeVolume(musicVolume > 0 ? 0 : 0.65)}
                    aria-label={musicVolume > 0 ? 'Bisukan' : 'Suarakan'}
                    className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-black/10 cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {musicVolume === 0 ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={musicVolume}
                    aria-label="Volume musik"
                    onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                    className="h-1 flex-1 cursor-pointer accent-current"
                    style={{ color: 'var(--accent-primary)' }}
                  />
                </div>

                <button
                  type="button"
                  onClick={onToggleLoop}
                  aria-pressed={isLooping}
                  className="inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium cursor-pointer"
                  style={{
                    borderColor: isLooping ? 'var(--accent-primary)' : 'var(--border-hairline)',
                    backgroundColor: isLooping ? 'var(--accent-soft)' : 'transparent',
                    color: isLooping ? 'var(--accent-highlight)' : 'var(--text-muted)',
                  }}
                >
                  <Repeat className="h-3 w-3" />
                  <span>Ulangi</span>
                </button>
              </div>
            </div>
          )}

          {parsedSpotify && (
            <div className={hasPlaylist ? 'border-t pt-3 space-y-2' : 'space-y-2'} style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Spotify</span>
                <a
                  href={parsedSpotify.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium hover:underline"
                  style={{ color: 'var(--accent-highlight)' }}
                >
                  <span>Buka</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <SpotifyEmbedPlayer
                uri={`spotify:${parsedSpotify.type}:${parsedSpotify.id}`}
                embedUrl={parsedSpotify.embedUrl}
                isDarkTheme={isDarkTheme}
                autoPlaySignal={expandSignal}
                onPlaybackChange={setSpotifyPlaying}
              />
            </div>
          )}
        </div>
      )}

      {minimized ? (
        <button
          type="button"
          onClick={() => setMinimized(false)}
          aria-label="Buka kembali panel musik"
          title="Tampilkan panel musik"
          className="flex h-11 w-11 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
            borderColor: visualIsPlaying ? 'var(--accent-primary)' : 'var(--border-hairline)',
            color: 'var(--text-primary)',
          }}
        >
          {visualIsPlaying ? (
            <div className="flex h-4 items-end gap-0.5" aria-hidden="true">
              <span className="h-4 w-0.5 rounded-full animate-eq-1" style={{ backgroundColor: 'var(--accent-highlight)' }} />
              <span className="h-4 w-0.5 rounded-full animate-eq-2" style={{ backgroundColor: 'var(--accent-highlight)' }} />
              <span className="h-4 w-0.5 rounded-full animate-eq-3" style={{ backgroundColor: 'var(--accent-highlight)' }} />
            </div>
          ) : (
            <Music2 className="h-4 w-4" style={{ color: 'var(--accent-highlight)' }} aria-hidden="true" />
          )}
        </button>
      ) : (
        /* Compact Bottom-Right Pill Bar */
        <div
          className="flex items-center gap-1.5 rounded-full border py-1.5 pl-3 pr-1.5 shadow-lg backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-primary)',
          }}
        >
          {visualIsPlaying ? (
            <div className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
              <span className="h-3.5 w-0.5 rounded-full animate-eq-1" style={{ backgroundColor: 'var(--accent-highlight)' }} />
              <span className="h-3.5 w-0.5 rounded-full animate-eq-2" style={{ backgroundColor: 'var(--accent-highlight)' }} />
              <span className="h-3.5 w-0.5 rounded-full animate-eq-3" style={{ backgroundColor: 'var(--accent-highlight)' }} />
            </div>
          ) : (
            <Music2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
          )}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex items-center gap-1 max-w-[155px] text-xs font-medium cursor-pointer pl-0.5"
            aria-expanded={expanded}
            aria-label="Buka atau tutup daftar putar musik"
          >
            <span className="truncate">
              {pendingAutoPlay && !isPlaying && hasPlaylist ? 'Ketuk untuk putar' : trackTitle}
            </span>
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5 shrink-0 opacity-70" />
            )}
          </button>

          {hasPlaylist && audioPlaylist.length > 1 && (
            <button
              type="button"
              onClick={onNextPlaylist}
              aria-label="Lagu berikutnya"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-black/10 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setExpanded(false);
              setMinimized(true);
            }}
            aria-label="Minimize panel musik"
            title="Minimize"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-black/10 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>

          {hasPlaylist ? (
            <button
              type="button"
              data-music-toggle="true"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-95 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? 'Tutup pemutar Spotify' : 'Buka pemutar Spotify'}
              className="inline-flex h-8 items-center justify-center rounded-full px-3 text-[11px] font-medium text-white transition-transform active:scale-95 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {expanded ? 'Tutup' : 'Putar'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
