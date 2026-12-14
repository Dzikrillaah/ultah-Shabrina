import { motion } from 'motion/react';
import { MailOpen, Music2 } from 'lucide-react';
import { parseSpotifyUrl } from '../data/defaultBirthdayData';
import { BirthdayConfig } from '../types/birthday';

interface OpeningCoverProps {
  config: BirthdayConfig;
  onOpenCard: () => void;
}

export function OpeningCover({ config, onOpenCard }: OpeningCoverProps) {
  const hasPlaylist = config.audioPlaylist.length > 0;
  const hasSpotify = Boolean(parseSpotifyUrl(config.spotifyUrl));
  const hasAnyMusic = hasPlaylist || hasSpotify;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      className="fixed inset-0 z-50 flex items-center justify-center px-5 py-10"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        backgroundImage: 'var(--hero-glow)',
        color: 'var(--text-primary)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg rounded-2xl border p-8 sm:p-11 text-center shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div
          className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium"
          style={{ color: 'var(--text-muted)' }}
        >
          <span className="font-mono-tabular" style={{ color: 'var(--accent-highlight)' }}>
            {config.birthDate}
          </span>
          <span aria-hidden="true">·</span>
          <span>Merayakan Usia ke-{config.age}</span>
        </div>

        <h1
          className="font-display text-balance mt-5 text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.15]"
          style={{ color: 'var(--text-primary)' }}
        >
          Sebuah Ucapan Spesial untuk {config.recipientName}
        </h1>

        <p
          className="mt-4 text-sm sm:text-base leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          Dikirim dengan hangat oleh {config.senderName}. Buka kartu untuk membaca pesan, melihat bingkai kenangan, dan merayakan hari spesialmu.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onOpenCard}
            className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl px-7 py-3 text-sm font-medium text-white transition-transform duration-150 active:scale-[0.98] cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <MailOpen className="h-4 w-4" aria-hidden="true" />
            <span>{hasAnyMusic ? 'Buka Ucapan & Putar Musik' : 'Buka Ucapan'}</span>
          </button>

          {hasAnyMusic && (
            <span
              className="inline-flex items-center gap-1.5 text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              <Music2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {hasPlaylist
                  ? 'Playlist lagu otomatis diputar saat kartu dibuka'
                  : 'Pemutar Spotify disiapkan di pojok kanan bawah'}
              </span>
            </span>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
