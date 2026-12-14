import { motion } from 'motion/react';
import { BookOpen, ImageIcon, PartyPopper, Pause, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { BirthdayConfig } from '../types/birthday';

interface HeroSectionProps {
  config: BirthdayConfig;
  photoCount: number;
  hasPlaylist: boolean;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onTriggerConfetti: () => void;
}

export function HeroSection({
  config,
  photoCount,
  hasPlaylist,
  isMusicPlaying,
  onToggleMusic,
  onTriggerConfetti,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  const daysLived = Math.max(1, config.age) * 365 + Math.floor(Math.max(1, config.age) / 4);

  return (
    <section
      id="beranda"
      className="relative overflow-hidden"
      style={{ backgroundImage: 'var(--hero-glow)' }}
    >
      <div className="mx-auto max-w-[1200px] px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Column: Clean Editorial Typographic Hierarchy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-10 lg:col-span-6 lg:py-4"
          >
            <div className="space-y-6">
              {/* Clean Unboxed Metadata Kicker */}
              <div
                className="flex flex-wrap items-center gap-2.5 text-sm font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                <span className="font-mono-tabular" style={{ color: 'var(--accent-highlight)' }}>
                  {config.birthDate}
                </span>
                <span aria-hidden="true">·</span>
                <span>Merayakan Usia ke-{config.age}</span>
                <span aria-hidden="true">·</span>
                <span>Dari {config.senderName}</span>
              </div>

              <h1
                className="font-display text-balance font-semibold tracking-tight leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.4rem, 4.4vw, 3.95rem)',
                  color: 'var(--text-primary)',
                }}
              >
                {config.heroHeadline}
              </h1>

              <p
                className="max-w-lg text-base sm:text-lg leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {config.heroSubtitle}
              </p>
            </div>

            {/* Streamlined Action Row */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#ucapan"
                onClick={onTriggerConfetti}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Buka Surat Ucapan</span>
              </a>

              {hasPlaylist && (
                <button
                  type="button"
                  data-music-toggle="true"
                  onClick={onToggleMusic}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {isMusicPlaying ? (
                    <>
                      <Pause className="h-4 w-4" style={{ color: 'var(--accent-highlight)' }} aria-hidden="true" />
                      <span>Jeda Musik</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" style={{ color: 'var(--accent-highlight)' }} aria-hidden="true" />
                      <span>Putar Musik</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onTriggerConfetti}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-highlight)',
                }}
              >
                <PartyPopper className="h-4 w-4" aria-hidden="true" />
                <span>Rayakan</span>
              </button>
            </div>
          </motion.div>

          {/* Right Column: Clean Full-Height Editorial Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div
              className="group relative h-[320px] sm:h-[420px] lg:h-full lg:min-h-[470px] w-full overflow-hidden rounded-2xl border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              {!imgError && config.heroImage ? (
                <img
                  src={config.heroImage}
                  alt={`Perayaan ulang tahun ${config.recipientName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
                  <ImageIcon className="h-10 w-10 opacity-40" style={{ color: 'var(--text-muted)' }} />
                  <p className="font-display text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
                    Kenangan {config.recipientName}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Clean 3-Column Milestone Strip */}
        <div
          className="mt-12 grid grid-cols-3 gap-4 border-t border-b py-7 sm:gap-8"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Babak Usia Baru
            </p>
            <p className="font-display tabular-nums mt-1.5 text-xl sm:text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {config.age} Tahun
            </p>
          </div>
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Perjalanan Waktu
            </p>
            <p className="font-display tabular-nums mt-1.5 text-xl sm:text-3xl font-semibold" style={{ color: 'var(--accent-highlight)' }}>
              {daysLived.toLocaleString('id-ID')} Hari
            </p>
          </div>
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Bingkai Kenangan
            </p>
            <p className="font-display tabular-nums mt-1.5 text-xl sm:text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {photoCount} Foto
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
