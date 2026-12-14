// Sequential URL & local audio playlist player with candle-blow celebration chime
import { AudioPlaylistItem } from '../types/birthday';

interface PlaylistCallbacks {
  onTrackChange?: (index: number) => void;
  onPlayStarted?: () => void;
  onEnded?: () => void;
  onError?: (trackTitle: string) => void;
  onAutoPlayBlocked?: () => void;
}

class BirthdayMusicEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private loop = true;
  private volume = 0.65;

  private playlist: AudioPlaylistItem[] = [];
  private playlistIndex = 0;
  private audioEl: HTMLAudioElement | null = null;
  private callbacks: PlaylistCallbacks = {};
  private playSessionId = 0;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
  }

  public setLoop(shouldLoop: boolean): void {
    this.loop = shouldLoop;
    if (this.audioEl) {
      this.audioEl.loop = shouldLoop && this.playlist.length <= 1;
    }
  }

  public setPlaylist(items: AudioPlaylistItem[]): void {
    this.playlist = items;
    if (this.playlistIndex >= items.length) {
      this.playlistIndex = 0;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public playPlaylist(index = this.playlistIndex, callbacks: PlaylistCallbacks = {}): void {
    this.callbacks = callbacks;
    if (this.playlist.length === 0) {
      this.isPlaying = false;
      callbacks.onEnded?.();
      return;
    }

    const sessionId = ++this.playSessionId;
    const safeIndex = ((index % this.playlist.length) + this.playlist.length) % this.playlist.length;
    this.playlistIndex = safeIndex;
    this.callbacks.onTrackChange?.(safeIndex);

    const item = this.playlist[safeIndex];
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
    }

    this.audioEl.pause();
    this.audioEl.src = item.url;
    this.audioEl.volume = this.volume;
    this.audioEl.loop = this.loop && this.playlist.length === 1;

    this.audioEl.onended = () => {
      if (sessionId !== this.playSessionId || !this.isPlaying) return;
      const nextIdx = this.playlistIndex + 1;
      if (nextIdx < this.playlist.length) {
        this.playPlaylist(nextIdx, this.callbacks);
      } else if (this.loop) {
        this.playPlaylist(0, this.callbacks);
      } else {
        this.isPlaying = false;
        this.callbacks.onEnded?.();
      }
    };

    this.audioEl.onerror = () => {
      if (sessionId !== this.playSessionId || !this.isPlaying) return;
      this.callbacks.onError?.(item.title);
      if (this.playlist.length > 1 && this.playlistIndex + 1 < this.playlist.length) {
        this.playPlaylist(this.playlistIndex + 1, this.callbacks);
      } else {
        this.isPlaying = false;
        this.callbacks.onEnded?.();
      }
    };

    this.isPlaying = true;
    void this.audioEl
      .play()
      .then(() => {
        if (sessionId !== this.playSessionId || !this.isPlaying) return;
        this.callbacks.onPlayStarted?.();
      })
      .catch((err: unknown) => {
        if (sessionId !== this.playSessionId) return;
        const errorName = err instanceof DOMException ? err.name : '';
        if (errorName === 'AbortError') return;
        this.isPlaying = false;
        if (errorName === 'NotAllowedError') {
          this.callbacks.onAutoPlayBlocked?.();
        } else {
          this.callbacks.onError?.(item.title);
          this.callbacks.onEnded?.();
        }
      });
  }

  public nextPlaylistTrack(): void {
    if (this.playlist.length === 0) return;
    const nextIdx = (this.playlistIndex + 1) % this.playlist.length;
    this.playPlaylist(nextIdx, this.callbacks);
  }

  public prevPlaylistTrack(): void {
    if (this.playlist.length === 0) return;
    const prevIdx = (this.playlistIndex - 1 + this.playlist.length) % this.playlist.length;
    this.playPlaylist(prevIdx, this.callbacks);
  }

  public stop(): void {
    this.playSessionId++;
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  public playCelebrationChime(): void {
    const ctx = this.ensureContext();
    const chimeNotes = [349.23, 440.0, 523.25, 698.46];
    chimeNotes.forEach((freq, idx) => {
      window.setTimeout(() => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.14 * this.volume, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.15);
      }, idx * 90);
    });
  }
}

export const musicEngine = new BirthdayMusicEngine();
