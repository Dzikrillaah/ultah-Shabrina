/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { musicEngine } from './audio/birthdayMusicEngine';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { FloatingMusicBar } from './components/FloatingMusicBar';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InteractiveCandleAndLetter } from './components/InteractiveCandleAndLetter';
import { InteractiveGallery } from './components/InteractiveGallery';
import { MarqueeDivider } from './components/MarqueeDivider';
import { OpeningCover } from './components/OpeningCover';
import {
  DEFAULT_BIRTHDAY_CONFIG,
  DEFAULT_GALLERY_PHOTOS,
  loadSavedState,
  resetAllStoredData,
  saveConfig,
  savePhotos,
} from './data/defaultBirthdayData';
import { AudioPlaylistItem, BirthdayConfig, GalleryPhoto } from './types/birthday';

export default function App() {
  const [initialState] = useState(() => loadSavedState());
  const [config, setConfig] = useState<BirthdayConfig>(() => ({
    ...initialState.config,
    audioPlaylist: initialState.config.audioPlaylist.filter(
      (item) => !item.isLocalFile && !item.url.startsWith('blob:')
    ),
  }));
  const [photos, setPhotos] = useState<GalleryPhoto[]>(initialState.photos);

  const [isRecipientMode, setIsRecipientMode] = useState<boolean>(
    () => initialState.openedFromShareLink && initialState.config.lockRecipientMode
  );
  const [isPreviewingRecipient, setIsPreviewingRecipient] = useState(false);

  const [showOpeningCover, setShowOpeningCover] = useState<boolean>(
    () =>
      initialState.openedFromShareLink &&
      (initialState.config.autoPlayMusic || initialState.config.lockRecipientMode)
  );

  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isAudioConfirmedPlaying, setIsAudioConfirmedPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [currentPlaylistIndex, setCurrentPlaylistIndex] = useState(0);
  const [playlistError, setPlaylistError] = useState('');
  const [pendingAutoPlay, setPendingAutoPlay] = useState(false);
  const [expandSignal, setExpandSignal] = useState(0);

  const userPausedMusicRef = useRef(false);
  const initialAutoPlayHandledRef = useRef(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', config.themePalette);
  }, [config.themePalette]);

  useEffect(() => {
    if (!initialState.openedFromShareLink || !isRecipientMode) {
      const persistable: BirthdayConfig = {
        ...config,
        audioPlaylist: config.audioPlaylist.filter((i) => !i.isLocalFile && !i.url.startsWith('blob:')),
      };
      saveConfig(persistable);
    }
  }, [config, initialState.openedFromShareLink, isRecipientMode]);

  useEffect(() => {
    if (!initialState.openedFromShareLink || !isRecipientMode) {
      savePhotos(photos);
    }
  }, [photos, initialState.openedFromShareLink, isRecipientMode]);

  useEffect(() => {
    musicEngine.setVolume(config.musicVolume);
  }, [config.musicVolume]);

  useEffect(() => {
    musicEngine.setLoop(isLooping);
  }, [isLooping]);

  useEffect(() => {
    musicEngine.setPlaylist(config.audioPlaylist);
  }, [config.audioPlaylist]);

  useEffect(() => {
    return () => {
      musicEngine.stop();
    };
  }, []);

  const playlistCallbacks = {
    onTrackChange: (idx: number) => {
      setCurrentPlaylistIndex(idx);
      setPlaylistError('');
    },
    onPlayStarted: () => {
      setIsMusicPlaying(true);
      setIsAudioConfirmedPlaying(true);
    },
    onEnded: () => {
      setIsMusicPlaying(false);
      setIsAudioConfirmedPlaying(false);
    },
    onError: (title: string) => {
      setPlaylistError(`Gagal memutar "${title}". Pastikan link mengarah ke file audio langsung.`);
    },
    onAutoPlayBlocked: () => {
      setIsMusicPlaying(false);
      setIsAudioConfirmedPlaying(false);
      setPendingAutoPlay(true);
    },
  };

  // Attempt automatic playback on page load (non-cover mode) with first-gesture fallback
  useEffect(() => {
    if (showOpeningCover || !config.autoPlayMusic) return;
    if (initialAutoPlayHandledRef.current) return;

    if (config.audioPlaylist.length > 0 && !userPausedMusicRef.current) {
      initialAutoPlayHandledRef.current = true;
      musicEngine.setPlaylist(config.audioPlaylist);
      musicEngine.playPlaylist(0, playlistCallbacks);
      setIsMusicPlaying(true);
    } else if (config.spotifyUrl) {
      initialAutoPlayHandledRef.current = true;
      setExpandSignal((prev) => prev + 1);
    }
  }, [showOpeningCover, config.autoPlayMusic, config.audioPlaylist, config.spotifyUrl]);

  // If browser blocked unmuted autoplay before first interaction, start on first tap/click/key
  useEffect(() => {
    if (!pendingAutoPlay) return;

    const resumeOnFirstInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-music-toggle="true"]')) {
        return;
      }
      if (userPausedMusicRef.current || config.audioPlaylist.length === 0) {
        setPendingAutoPlay(false);
        return;
      }
      setPendingAutoPlay(false);
      musicEngine.playPlaylist(currentPlaylistIndex, playlistCallbacks);
      setIsMusicPlaying(true);
    };

    window.addEventListener('pointerdown', resumeOnFirstInteraction, { once: true, capture: true });
    window.addEventListener('keydown', resumeOnFirstInteraction, { once: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', resumeOnFirstInteraction, true);
      window.removeEventListener('keydown', resumeOnFirstInteraction, true);
    };
  }, [pendingAutoPlay, config.audioPlaylist, currentPlaylistIndex]);

  const triggerConfetti = () => {
    setConfettiBurstKey((prev) => prev + 1);
  };

  const handleOpenCover = () => {
    setShowOpeningCover(false);
    triggerConfetti();
    userPausedMusicRef.current = false;
    setPendingAutoPlay(false);

    if (config.autoPlayMusic) {
      if (config.audioPlaylist.length > 0) {
        musicEngine.setPlaylist(config.audioPlaylist);
        musicEngine.playPlaylist(0, playlistCallbacks);
        setIsMusicPlaying(true);
      }
      if (config.spotifyUrl) {
        setExpandSignal((prev) => prev + 1);
      }
    }
  };

  const handleBlowCandle = () => {
    triggerConfetti();
    musicEngine.playCelebrationChime();
  };

  const handleToggleMusic = () => {
    if (config.audioPlaylist.length === 0) return;
    if (isMusicPlaying) {
      userPausedMusicRef.current = true;
      setPendingAutoPlay(false);
      musicEngine.stop();
      setIsMusicPlaying(false);
      setIsAudioConfirmedPlaying(false);
    } else {
      userPausedMusicRef.current = false;
      setPendingAutoPlay(false);
      musicEngine.playPlaylist(currentPlaylistIndex, playlistCallbacks);
      setIsMusicPlaying(true);
    }
  };

  const handleAddPlaylistUrl = (title: string, normalizedUrl: string) => {
    const newItem: AudioPlaylistItem = {
      id: `pl-${Date.now()}`,
      title,
      url: normalizedUrl,
    };
    const nextList = [...config.audioPlaylist, newItem];
    userPausedMusicRef.current = false;
    setPendingAutoPlay(false);
    setPlaylistError('');
    musicEngine.setPlaylist(nextList);
    setConfig((prev) => ({
      ...prev,
      audioPlaylist: nextList,
      selectedTrackId: 'playlist',
    }));
    if (!isMusicPlaying) {
      musicEngine.playPlaylist(nextList.length - 1, playlistCallbacks);
      setIsMusicPlaying(true);
    }
  };

  const handleAddLocalPlaylistFiles = (files: FileList) => {
    const newItems: AudioPlaylistItem[] = Array.from(files).map((file, i) => ({
      id: `pl-local-${Date.now()}-${i}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      url: URL.createObjectURL(file),
      isLocalFile: true,
    }));
    const nextList = [...config.audioPlaylist, ...newItems];
    userPausedMusicRef.current = false;
    setPendingAutoPlay(false);
    setPlaylistError('');
    musicEngine.setPlaylist(nextList);
    setConfig((prev) => ({
      ...prev,
      audioPlaylist: nextList,
      selectedTrackId: 'playlist',
    }));
    musicEngine.playPlaylist(config.audioPlaylist.length, playlistCallbacks);
    setIsMusicPlaying(true);
  };

  const handlePlayPlaylistIndex = (index: number) => {
    userPausedMusicRef.current = false;
    setPendingAutoPlay(false);
    setPlaylistError('');
    musicEngine.playPlaylist(index, playlistCallbacks);
    setIsMusicPlaying(true);
  };

  const handleMovePlaylistItem = (index: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= config.audioPlaylist.length) return;
    const copy = [...config.audioPlaylist];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setConfig((prev) => ({ ...prev, audioPlaylist: copy }));
    if (currentPlaylistIndex === index) {
      setCurrentPlaylistIndex(target);
    } else if (currentPlaylistIndex === target) {
      setCurrentPlaylistIndex(index);
    }
  };

  const handleRemovePlaylistItem = (id: string) => {
    const targetItem = config.audioPlaylist.find((i) => i.id === id);
    if (targetItem?.isLocalFile && targetItem.url.startsWith('blob:')) {
      URL.revokeObjectURL(targetItem.url);
    }
    const nextList = config.audioPlaylist.filter((i) => i.id !== id);
    if (nextList.length === 0) {
      musicEngine.stop();
      setIsMusicPlaying(false);
      setIsAudioConfirmedPlaying(false);
      setPendingAutoPlay(false);
    }
    setConfig((prev) => ({
      ...prev,
      audioPlaylist: nextList,
    }));
    setCurrentPlaylistIndex(0);
  };

  const handleSetSpotifyUrl = (canonicalUrl: string) => {
    setConfig((prev) => ({ ...prev, spotifyUrl: canonicalUrl }));
    setExpandSignal((prev) => prev + 1);
  };

  const handleClearSpotifyUrl = () => {
    setConfig((prev) => ({ ...prev, spotifyUrl: '' }));
  };

  const handleAddPhoto = (newPhoto: GalleryPhoto) => {
    setPhotos((prev) => [newPhoto, ...prev]);
  };

  const handleUpdatePhoto = (updated: GalleryPhoto) => {
    setPhotos((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleDeletePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMovePhoto = (id: string, direction: 'left' | 'right') => {
    setPhotos((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      if (idx < 0) return prev;
      const targetIdx = direction === 'left' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  };

  const handleResetAll = () => {
    resetAllStoredData();
    if (window.location.search.includes('kartu=')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    musicEngine.stop();
    setConfig(DEFAULT_BIRTHDAY_CONFIG);
    setPhotos(DEFAULT_GALLERY_PHOTOS);
    setCurrentPlaylistIndex(0);
    setPlaylistError('');
    setIsMusicPlaying(false);
    setIsAudioConfirmedPlaying(false);
    setIsRecipientMode(false);
    setIsPreviewingRecipient(false);
    setShowOpeningCover(false);
  };

  const handleStartPreview = () => {
    musicEngine.stop();
    setIsMusicPlaying(false);
    setIsAudioConfirmedPlaying(false);
    setIsPreviewingRecipient(true);
    setShowOpeningCover(true);
  };

  const handleExitPreview = () => {
    setIsPreviewingRecipient(false);
    setShowOpeningCover(false);
  };

  const effectiveRecipientMode = isRecipientMode || isPreviewingRecipient;

  return (
    <div className="min-h-screen flex flex-col">
      <ConfettiCanvas burstKey={confettiBurstKey} palette={config.themePalette} />

      <AnimatePresence>
        {showOpeningCover && (
          <OpeningCover config={config} onOpenCard={handleOpenCover} />
        )}
      </AnimatePresence>

      <Header
        isRecipientMode={effectiveRecipientMode}
        onOpenCustomize={() => setCustomizeOpen(true)}
        onTriggerConfetti={triggerConfetti}
      />

      <main className="flex-1">
        <HeroSection
          config={config}
          photoCount={photos.length}
          hasPlaylist={config.audioPlaylist.length > 0}
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={handleToggleMusic}
          onTriggerConfetti={triggerConfetti}
        />

        <MarqueeDivider recipientName={config.recipientName} age={config.age} />

        <InteractiveCandleAndLetter
          config={config}
          isRecipientMode={effectiveRecipientMode}
          onOpenCustomize={() => setCustomizeOpen(true)}
          onBlowCandle={handleBlowCandle}
        />

        <InteractiveGallery
          photos={photos}
          isRecipientMode={effectiveRecipientMode}
          onAddPhoto={handleAddPhoto}
          onUpdatePhoto={handleUpdatePhoto}
          onDeletePhoto={handleDeletePhoto}
          onMovePhoto={handleMovePhoto}
        />
      </main>

      <footer
        className="border-t py-8 px-5 sm:px-8"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              Hari Istimewa · Edisi {config.recipientName}
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Dibuat dengan penuh kehangatan oleh {config.senderName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            <a href="#beranda" className="hover:underline">Kembali ke Atas</a>

            {isPreviewingRecipient ? (
              <button
                type="button"
                onClick={handleExitPreview}
                className="hover:underline cursor-pointer"
                style={{ color: 'var(--accent-highlight)' }}
              >
                Keluar dari Pratinjau Penerima
              </button>
            ) : !effectiveRecipientMode ? (
              <button
                type="button"
                onClick={() => setCustomizeOpen(true)}
                className="hover:underline cursor-pointer"
              >
                Ubah Ucapan &amp; Tema
              </button>
            ) : null}
          </div>
        </div>
      </footer>

      <FloatingMusicBar
        audioPlaylist={config.audioPlaylist}
        currentPlaylistIndex={currentPlaylistIndex}
        playlistError={playlistError}
        spotifyUrl={config.spotifyUrl}
        themePalette={config.themePalette}
        musicVolume={config.musicVolume}
        isLooping={isLooping}
        isPlaying={isMusicPlaying}
        isConfirmedPlaying={isAudioConfirmedPlaying}
        pendingAutoPlay={pendingAutoPlay}
        expandSignal={expandSignal}
        onTogglePlay={handleToggleMusic}
        onPlayPlaylistIndex={handlePlayPlaylistIndex}
        onNextPlaylist={() => musicEngine.nextPlaylistTrack()}
        onPrevPlaylist={() => musicEngine.prevPlaylistTrack()}
        onChangeVolume={(vol) => setConfig((prev) => ({ ...prev, musicVolume: vol }))}
        onToggleLoop={() => setIsLooping((prev) => !prev)}
      />

      {!effectiveRecipientMode && (
        <CustomizeDrawer
          open={customizeOpen}
          config={config}
          photos={photos}
          isMusicPlaying={isMusicPlaying}
          currentPlaylistIndex={currentPlaylistIndex}
          playlistError={playlistError}
          onClose={() => setCustomizeOpen(false)}
          onChangeConfig={setConfig}
          onToggleMusic={handleToggleMusic}
          onAddPlaylistUrl={handleAddPlaylistUrl}
          onAddLocalPlaylistFiles={handleAddLocalPlaylistFiles}
          onPlayPlaylistIndex={handlePlayPlaylistIndex}
          onMovePlaylistItem={handleMovePlaylistItem}
          onRemovePlaylistItem={handleRemovePlaylistItem}
          onSetSpotifyUrl={handleSetSpotifyUrl}
          onClearSpotifyUrl={handleClearSpotifyUrl}
          onPreviewRecipientMode={handleStartPreview}
          onResetAll={handleResetAll}
        />
      )}
    </div>
  );
}
