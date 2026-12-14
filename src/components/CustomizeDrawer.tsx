import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  Lock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  encodeSharePayload,
  normalizeAudioStreamUrl,
  parseSpotifyUrl,
} from '../data/defaultBirthdayData';
import { BirthdayConfig, GalleryPhoto, ThemePalette } from '../types/birthday';

interface CustomizeDrawerProps {
  open: boolean;
  config: BirthdayConfig;
  photos: GalleryPhoto[];
  isMusicPlaying: boolean;
  currentPlaylistIndex: number;
  playlistError: string;
  onClose: () => void;
  onChangeConfig: (updated: BirthdayConfig) => void;
  onToggleMusic: () => void;
  onAddPlaylistUrl: (title: string, normalizedUrl: string) => void;
  onAddLocalPlaylistFiles: (files: FileList) => void;
  onPlayPlaylistIndex: (index: number) => void;
  onMovePlaylistItem: (index: number, direction: 'up' | 'down') => void;
  onRemovePlaylistItem: (id: string) => void;
  onSetSpotifyUrl: (canonicalUrl: string) => void;
  onClearSpotifyUrl: () => void;
  onPreviewRecipientMode: () => void;
  onResetAll: () => void;
}

const THEME_OPTIONS: Array<{
  id: ThemePalette;
  name: string;
  description: string;
  swatchBg: string;
  swatchAccent: string;
}> = [
  {
    id: 'midnight-blue',
    name: 'Hitam Obsidian & Biru',
    description: 'Latar hitam pekat yang bersih dengan aksen biru kobalt modern.',
    swatchBg: '#05070B',
    swatchAccent: '#2563EB',
  },
  {
    id: 'ivory-rose',
    name: 'Kertas Gading & Mawar',
    description: 'Latar kertas hangat dengan aksen merah mawar klasik.',
    swatchBg: '#FAF8F5',
    swatchAccent: '#BE123C',
  },
  {
    id: 'midnight-gold',
    name: 'Malam Elegan & Emas',
    description: 'Nuansa malam temaram yang intim dengan kilau keemasan.',
    swatchBg: '#0C0A09',
    swatchAccent: '#E5A93C',
  },
  {
    id: 'sage-linen',
    name: 'Linen Sejuk & Sage',
    description: 'Sentuhan hijau botani tenang di atas kanvas linen cerah.',
    swatchBg: '#F6F7F4',
    swatchAccent: '#2D6A4F',
  },
];

export function CustomizeDrawer({
  open,
  config,
  photos,
  isMusicPlaying,
  currentPlaylistIndex,
  playlistError,
  onClose,
  onChangeConfig,
  onToggleMusic,
  onAddPlaylistUrl,
  onAddLocalPlaylistFiles,
  onPlayPlaylistIndex,
  onMovePlaylistItem,
  onRemovePlaylistItem,
  onSetSpotifyUrl,
  onClearSpotifyUrl,
  onPreviewRecipientMode,
  onResetAll,
}: CustomizeDrawerProps) {
  const [activeTab, setActiveTab] = useState<'pesan' | 'musik' | 'tema' | 'bagikan'>('pesan');
  const [copied, setCopied] = useState(false);

  // Playlist Link state
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState('');

  // Spotify state
  const [spotifyInput, setSpotifyInput] = useState(config.spotifyUrl);
  const [spotifyError, setSpotifyError] = useState('');
  const [spotifySaved, setSpotifySaved] = useState(false);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSpotifyInput(config.spotifyUrl);
  }, [config.spotifyUrl]);

  const updateField = <K extends keyof BirthdayConfig>(key: K, value: BirthdayConfig[K]) => {
    onChangeConfig({ ...config, [key]: value });
  };

  const hasLocalUploadedPhotos = photos.some((p) => p.src.startsWith('data:'));
  const hasLocalPlaylistFiles = config.audioPlaylist.some((p) => p.isLocalFile || p.url.startsWith('blob:'));
  const isDarkTheme = config.themePalette === 'midnight-blue' || config.themePalette === 'midnight-gold';
  const parsedSpotify = parseSpotifyUrl(config.spotifyUrl, isDarkTheme);

  const handleAddUrlTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError('');

    const maybeSpotify = parseSpotifyUrl(linkUrl, isDarkTheme);
    if (maybeSpotify) {
      setSpotifyInput(maybeSpotify.canonicalUrl);
      setLinkError(
        'Ini adalah link Spotify. Gunakan kotak "Tautan Lagu Spotify" di bawah agar pemutar Spotify terpasang dengan benar.'
      );
      return;
    }

    if (/^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(linkUrl.trim())) {
      setLinkError(
        'Link halaman YouTube tidak dapat diputar langsung sebagai file audio. Gunakan link file .mp3/.m4a langsung, Dropbox, atau link Spotify di bawah.'
      );
      return;
    }

    const normalized = normalizeAudioStreamUrl(linkUrl);
    if (!normalized) {
      setLinkError('Masukkan URL audio yang valid (awalan https://... atau link Dropbox / Google Drive).');
      return;
    }
    const fallbackTitle =
      linkTitle.trim() || `Lagu Pilihan #${config.audioPlaylist.length + 1}`;
    onAddPlaylistUrl(fallbackTitle, normalized);
    setLinkTitle('');
    setLinkUrl('');
  };

  const handleApplySpotify = (e: React.FormEvent) => {
    e.preventDefault();
    setSpotifyError('');
    const parsed = parseSpotifyUrl(spotifyInput, isDarkTheme);
    if (!parsed) {
      setSpotifyError('Link Spotify tidak valid. Contoh: https://open.spotify.com/track/...');
      return;
    }
    onSetSpotifyUrl(parsed.canonicalUrl);
    setSpotifySaved(true);
    window.setTimeout(() => setSpotifySaved(false), 2000);
  };

  const handleAudioFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    onAddLocalPlaylistFiles(files);
    e.target.value = '';
  };

  const handleCopyShareLink = async () => {
    const token = encodeSharePayload(config, photos);
    const shareUrl = `${window.location.origin}${window.location.pathname}?kartu=${token}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.history.replaceState(null, '', `?kartu=${token}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Kustomisasi Kartu Ucapan"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col border-l shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--border-hairline)' }}>
              <div>
                <h2 className="font-display text-xl font-semibold">Sesuaikan Kartu Ucapan</h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Semua perubahan langsung terlihat dan tersimpan otomatis.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup panel personalisasi"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-black/5 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b px-6 py-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="grid grid-cols-4 gap-1 rounded-xl p-1" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                {[
                  { id: 'pesan', label: 'Pesan' },
                  { id: 'musik', label: 'Musik' },
                  { id: 'tema', label: 'Tema' },
                  { id: 'bagikan', label: 'Bagikan' },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className="min-h-[36px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: isActive ? 'var(--bg-surface)' : 'transparent',
                        color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {activeTab === 'pesan' && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Nama Penerima
                      </label>
                      <input
                        type="text"
                        value={config.recipientName}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChangeConfig({
                            ...config,
                            recipientName: val,
                            heroHeadline: `Selamat Ulang Tahun, ${val || 'Sahabat'}`,
                          });
                        }}
                        className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Usia ke-
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={120}
                        value={config.age}
                        onChange={(e) => updateField('age', Math.max(1, parseInt(e.target.value, 10) || 1))}
                        className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Tanggal Spesial
                      </label>
                      <input
                        type="text"
                        value={config.birthDate}
                        onChange={(e) => updateField('birthDate', e.target.value)}
                        className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Nama Pengirim
                      </label>
                      <input
                        type="text"
                        value={config.senderName}
                        onChange={(e) => updateField('senderName', e.target.value)}
                        className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Judul Utama Halaman
                    </label>
                    <input
                      type="text"
                      value={config.heroHeadline}
                      onChange={(e) => updateField('heroHeadline', e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Kalimat Pembuka Singkat
                    </label>
                    <textarea
                      rows={2}
                      value={config.heroSubtitle}
                      onChange={(e) => updateField('heroSubtitle', e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Judul Surat Ucapan
                    </label>
                    <input
                      type="text"
                      value={config.letterTitle}
                      onChange={(e) => updateField('letterTitle', e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Isi Surat Ucapan Personal
                    </label>
                    <textarea
                      rows={7}
                      value={config.letterBody}
                      onChange={(e) => updateField('letterBody', e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm leading-relaxed focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Pesan Setelah Tiup Lilin
                    </label>
                    <input
                      type="text"
                      value={config.wishHighlight}
                      onChange={(e) => updateField('wishHighlight', e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>
                </>
              )}

              {activeTab === 'musik' && (
                <div className="space-y-5">
                  {/* Autoplay on Open Setting */}
                  <div
                    className="rounded-xl border p-4"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold">Putar Otomatis Saat Dibuka</p>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          Saat halaman atau kartu dibuka, playlist lagu langsung berputar otomatis secara berurutan.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={config.autoPlayMusic}
                        aria-label="Putar otomatis saat kartu dibuka"
                        onClick={() => updateField('autoPlayMusic', !config.autoPlayMusic)}
                        className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                        style={{
                          backgroundColor: config.autoPlayMusic ? 'var(--accent-primary)' : 'rgba(120,113,108,0.35)',
                        }}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            config.autoPlayMusic ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Multi-Song Link Playlist Builder */}
                  <div
                    className="rounded-xl border p-4 space-y-3.5"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor:
                        config.selectedTrackId === 'playlist' && config.audioPlaylist.length > 0
                          ? 'var(--accent-primary)'
                          : 'var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">Playlist Link Lagu (Berurutan Otomatis)</p>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          Tambahkan satu atau beberapa link file audio (`.mp3`, `.m4a`, Dropbox, atau Google Drive). Link lagu akan ikut tersimpan di tautan bagikan dan berputar berurutan.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleAddUrlTrack} className="space-y-2.5">
                      <input
                        type="text"
                        value={linkTitle}
                        onChange={(e) => setLinkTitle(e.target.value)}
                        placeholder="Judul lagu (mis. Lagu Kenangan Kita)"
                        aria-label="Judul lagu"
                        className="w-full rounded-lg border px-3 py-2 text-xs focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      />
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="url"
                          required
                          value={linkUrl}
                          onChange={(e) => {
                            setLinkUrl(e.target.value);
                            setLinkError('');
                          }}
                          placeholder="https://.../lagu.mp3"
                          aria-label="Link audio lagu"
                          className="flex-1 rounded-lg border px-3 py-2 text-xs focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-hairline)',
                          }}
                        />
                        <button
                          type="submit"
                          className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-white cursor-pointer whitespace-nowrap shrink-0"
                          style={{ backgroundColor: 'var(--accent-primary)' }}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Tambah Lagu</span>
                        </button>
                      </div>
                    </form>

                    {linkError && <p className="text-xs font-medium text-rose-400">{linkError}</p>}
                    {playlistError && <p className="text-xs font-medium text-rose-400">{playlistError}</p>}

                    {/* Playlist Queue */}
                    {config.audioPlaylist.length > 0 && (
                      <div className="space-y-2 pt-1">
                        {config.audioPlaylist.map((item, idx) => {
                          const isCurrent =
                            config.selectedTrackId === 'playlist' && currentPlaylistIndex === idx;
                          const isCurrentPlaying = isCurrent && isMusicPlaying;

                          return (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                              style={{
                                backgroundColor: isCurrent ? 'var(--accent-soft)' : 'var(--bg-surface)',
                                borderColor: isCurrent ? 'var(--accent-primary)' : 'var(--border-hairline)',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => onPlayPlaylistIndex(idx)}
                                className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                              >
                                <span
                                  className="font-mono-tabular text-[11px] font-medium shrink-0"
                                  style={{ color: isCurrent ? 'var(--accent-highlight)' : 'var(--text-muted)' }}
                                >
                                  {String(idx + 1).padStart(2, '0')}.
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-medium">{item.title}</p>
                                  <p className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                    {item.isLocalFile ? 'File perangkat (hanya lokal)' : item.url}
                                  </p>
                                </div>
                                {isCurrentPlaying ? (
                                  <Pause className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-highlight)' }} />
                                ) : (
                                  <Play className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                                )}
                              </button>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => onMovePlaylistItem(idx, 'up')}
                                  aria-label="Naikkan urutan"
                                  className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === config.audioPlaylist.length - 1}
                                  onClick={() => onMovePlaylistItem(idx, 'down')}
                                  aria-label="Turunkan urutan"
                                  className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRemovePlaylistItem(item.id)}
                                  aria-label={`Hapus ${item.title}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Optional Local Multi-File Upload + Volume */}
                    <div className="border-t pt-3 space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          Atau uji putar file MP3 dari perangkat:
                        </span>
                        <input
                          ref={audioInputRef}
                          type="file"
                          accept="audio/*"
                          multiple
                          onChange={handleAudioFileChange}
                          className="hidden"
                        />
                        <div className="flex items-center gap-2">
                          {config.audioPlaylist.length > 0 && (
                            <button
                              type="button"
                              onClick={onToggleMusic}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium text-white cursor-pointer whitespace-nowrap"
                              style={{ backgroundColor: 'var(--accent-primary)' }}
                            >
                              {isMusicPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                              <span>{isMusicPlaying ? 'Jeda' : 'Putar'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => audioInputRef.current?.click()}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium cursor-pointer whitespace-nowrap"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-hairline)',
                            }}
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>Pilih File</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Volume2 className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={config.musicVolume}
                          aria-label="Volume awal musik"
                          onChange={(e) => updateField('musicVolume', parseFloat(e.target.value))}
                          className="h-1.5 flex-1 cursor-pointer accent-current"
                          style={{ color: 'var(--accent-primary)' }}
                        />
                        <span className="font-mono-tabular text-xs w-9 text-right" style={{ color: 'var(--text-muted)' }}>
                          {Math.round(config.musicVolume * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Spotify URL Input */}
                  <div
                    className="rounded-xl border p-4 space-y-3"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: parsedSpotify ? 'var(--accent-primary)' : 'var(--border-hairline)',
                    }}
                  >
                    <div>
                      <p className="text-sm font-semibold">Tautan Lagu Spotify (Opsional)</p>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        Tempelkan link lagu, album, atau playlist Spotify untuk menampilkannya di pojok kanan bawah. Untuk pemutaran otomatis penuh tanpa perlu klik di dalam widget Spotify, gunakan Playlist Link Lagu di atas.
                      </p>
                    </div>

                    <form onSubmit={handleApplySpotify} className="space-y-2.5">
                      <input
                        type="text"
                        value={spotifyInput}
                        onChange={(e) => {
                          setSpotifyInput(e.target.value);
                          setSpotifyError('');
                        }}
                        placeholder="https://open.spotify.com/track/..."
                        aria-label="URL Lagu Spotify"
                        className="w-full rounded-lg border px-3 py-2 text-xs focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-white cursor-pointer"
                          style={{ backgroundColor: 'var(--accent-primary)' }}
                        >
                          {spotifySaved ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Spotify Terpasang</span>
                            </>
                          ) : (
                            <span>Pasang Spotify</span>
                          )}
                        </button>
                        {config.spotifyUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setSpotifyInput('');
                              setSpotifyError('');
                              onClearSpotifyUrl();
                            }}
                            aria-label="Hapus tautan Spotify"
                            className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer"
                            style={{ borderColor: 'var(--border-hairline)' }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>
                    </form>

                    {spotifyError && <p className="text-xs font-medium text-rose-400">{spotifyError}</p>}
                  </div>
                </div>
              )}

              {activeTab === 'tema' && (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Pilih nuansa warna editorial yang paling sesuai dengan kepribadian penerima ucapan.
                  </p>
                  {THEME_OPTIONS.map((theme) => {
                    const active = config.themePalette === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => updateField('themePalette', theme.id)}
                        className="flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                        }}
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border"
                            style={{
                              backgroundColor: theme.swatchBg,
                              borderColor: 'rgba(120,120,120,0.25)',
                            }}
                          >
                            <span
                              className="h-4 w-4 rounded-full"
                              style={{ backgroundColor: theme.swatchAccent }}
                            />
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{theme.name}</p>
                            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                              {theme.description}
                            </p>
                          </div>
                        </div>
                        {active && (
                          <Check className="h-5 w-5 shrink-0" style={{ color: 'var(--accent-highlight)' }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeTab === 'bagikan' && (
                <div className="space-y-5">
                  <div
                    className="rounded-xl border p-5"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Lock className="h-4 w-4" style={{ color: 'var(--accent-highlight)' }} />
                          <span>Sembunyikan Tombol Edit untuk Penerima</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          Aktifkan agar orang yang membuka tautan bagikan hanya melihat kartu ucapan yang rapi tanpa tombol edit. Anda tetap bebas mengedit kapan saja lewat halaman utama ini.
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={config.lockRecipientMode}
                        aria-label="Sembunyikan tombol edit untuk penerima"
                        onClick={() => updateField('lockRecipientMode', !config.lockRecipientMode)}
                        className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                        style={{
                          backgroundColor: config.lockRecipientMode ? 'var(--accent-primary)' : 'rgba(120,113,108,0.35)',
                        }}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            config.lockRecipientMode ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Shareable Link Box */}
                  <div
                    className="rounded-xl border p-5"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Share2 className="h-4 w-4" style={{ color: 'var(--accent-highlight)' }} />
                      <span>Bagikan ke Penerima</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      Klik tombol di bawah untuk menyalin tautan kartu ucapan ini beserta playlist link lagu dan tema yang Anda pilih.
                    </p>
                    {(hasLocalUploadedPhotos || hasLocalPlaylistFiles) && (
                      <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                        Catatan: File foto atau lagu yang diunggah dari perangkat hanya tersimpan di browser ini. Untuk membagikannya lewat tautan, gunakan link URL gambar/audio.
                      </p>
                    )}

                    <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={handleCopyShareLink}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-white cursor-pointer"
                        style={{ backgroundColor: 'var(--accent-primary)' }}
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>Tautan Ucapan Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Salin Tautan untuk Penerima</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onPreviewRecipientMode();
                        }}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <Eye className="h-4 w-4" />
                        <span>Pratinjau</span>
                      </button>
                    </div>
                  </div>

                  {/* Reset Box */}
                  <div
                    className="rounded-xl border p-5"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <p className="text-sm font-semibold">Kembalikan ke Contoh Awal</p>
                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      Atur ulang seluruh teks ucapan, playlist lagu, dan galeri foto kembali ke templat bawaan.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        onClose();
                      }}
                      className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium cursor-pointer"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Atur Ulang Semua Data</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t px-6 py-4 flex justify-end" style={{ borderColor: 'var(--border-hairline)' }}>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] rounded-lg px-5 py-2 text-sm font-medium text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Selesai &amp; Lihat Hasil
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
