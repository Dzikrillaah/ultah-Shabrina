import { AnimatePresence, motion } from 'motion/react';
import { Flame, PencilLine, RotateCcw, Wind } from 'lucide-react';
import { useState } from 'react';
import { BirthdayConfig } from '../types/birthday';

interface InteractiveCandleAndLetterProps {
  config: BirthdayConfig;
  isRecipientMode: boolean;
  onOpenCustomize: () => void;
  onBlowCandle: () => void;
}

export function InteractiveCandleAndLetter({
  config,
  isRecipientMode,
  onOpenCustomize,
  onBlowCandle,
}: InteractiveCandleAndLetterProps) {
  const [candleLit, setCandleLit] = useState(true);
  const [justBlown, setJustBlown] = useState(false);

  const handleBlowOut = () => {
    if (!candleLit) return;
    setCandleLit(false);
    setJustBlown(true);
    onBlowCandle();
  };

  const handleRelight = () => {
    setCandleLit(true);
    setJustBlown(false);
  };

  const paragraphs = config.letterBody
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section id="ucapan" className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 sm:py-20">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Personalized Letter Column */}
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border p-6 sm:p-10 lg:col-span-7"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border-hairline)' }}>
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Surat Ucapan Personal · Untuk {config.recipientName}
              </p>
              <h2
                className="font-display text-balance mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {config.letterTitle}
              </h2>
            </div>

            {!isRecipientMode && (
              <button
                type="button"
                onClick={onOpenCustomize}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                style={{
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-secondary)',
                  backgroundColor: 'var(--bg-canvas)',
                }}
              >
                <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit Pesan</span>
              </button>
            )}
          </div>

          <div className="mt-6 space-y-4 text-[15px] sm:text-base leading-[1.75]" style={{ color: 'var(--text-secondary)' }}>
            {paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-end border-t pt-5 text-sm" style={{ borderColor: 'var(--border-hairline)' }}>
            <span className="font-display text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
              {config.senderName}
            </span>
          </div>
        </motion.article>

        {/* Interactive Birthday Candle Ritual Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border p-6 sm:p-8 lg:col-span-5"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="text-center">
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Make your wish, shabrina!
            </p>
            <h3
              className="font-display text-balance mt-1.5 text-2xl font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {candleLit ? 'Pejamkan Mata & Buat Harapan' : 'Harapanmu Telah Terkirim'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {candleLit
                ? 'Sentuh tombol di bawah atau ketuk nyala lilin untuk meniupnya dan merayakan babak barumu.'
                : 'Lilin sudah ditiup. Semoga cahaya baik selalu menyertai setiap langkahmu.'}
            </p>
          </div>

          {/* Interactive SVG Artisan Cake & Candle */}
          <div className="my-7 flex justify-center">
            <button
              type="button"
              onClick={candleLit ? handleBlowOut : handleRelight}
              aria-label={candleLit ? 'Tiup lilin ulang tahun' : 'Nyalakan kembali lilin ulang tahun'}
              className="group relative flex flex-col items-center justify-center rounded-2xl p-6 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <svg
                width="200"
                height="190"
                viewBox="0 0 200 190"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="overflow-visible"
              >
                {/* Warm Halo Glow when lit */}
                {candleLit && (
                  <circle cx="100" cy="40" r="42" fill="url(#candleGlow)" opacity="0.7" />
                )}

                {/* Animated Flame */}
                {candleLit ? (
                  <g className="animate-flame">
                    <path
                      d="M100 16 C108 28, 110 40, 100 48 C90 40, 92 28, 100 16 Z"
                      fill="#F59E0B"
                    />
                    <path
                      d="M100 24 C104 32, 105 40, 100 46 C95 40, 96 32, 100 24 Z"
                      fill="#FEF3C7"
                    />
                  </g>
                ) : (
                  /* Gentle Smoke Wisp after blowing */
                  <motion.g
                    initial={{ opacity: 0.85, y: 0 }}
                    animate={{ opacity: 0, y: -22 }}
                    transition={{ duration: 1.4, ease: 'easeOut' }}
                  >
                    <path
                      d="M100 46 Q94 34 102 24 T98 8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      fill="none"
                      style={{ color: 'var(--text-muted)' }}
                    />
                  </motion.g>
                )}

                {/* Candle Wick & Body */}
                <line x1="100" y1="47" x2="100" y2="55" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
                <rect x="94" y="55" width="12" height="36" rx="3" fill="#F8FAFC" stroke="#60A5FA" strokeWidth="1.2" />
                <path d="M94 64 L106 69 M94 75 L106 80" stroke="#3B82F6" strokeWidth="1.5" opacity="0.65" />

                {/* Top Cake Tier */}
                <rect x="52" y="91" width="96" height="34" rx="10" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
                {/* Frosting Drip */}
                <path
                  d="M52 101 Q62 110 72 101 T92 101 T112 101 T132 101 T148 101 L148 96 Q148 91 140 91 L60 91 Q52 91 52 96 Z"
                  fill="var(--accent-primary)"
                  opacity="0.92"
                />

                {/* Bottom Cake Tier */}
                <rect x="36" y="125" width="128" height="40" rx="12" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5" />
                <path
                  d="M36 135 Q49 144 62 135 T88 135 T114 135 T140 135 T164 135 L164 130 Q164 125 154 125 L46 125 Q36 125 36 130 Z"
                  fill="#93C5FD"
                />

                {/* Sleek Pedestal Plate */}
                <ellipse cx="100" cy="168" rx="76" ry="7" fill="#64748B" />
                <path d="M88 172 L112 172 L118 184 L82 184 Z" fill="#475569" />

                <defs>
                  <radialGradient id="candleGlow" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
                  </radialGradient>
                </defs>
              </svg>

              <span className="mt-2 font-mono-tabular text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {candleLit ? 'Klik lilin untuk meniup' : 'Lilin telah padam'}
              </span>
            </button>
          </div>

          <div className="flex justify-center">
            {candleLit ? (
              <button
                type="button"
                onClick={handleBlowOut}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-transform duration-150 active:scale-[0.98] cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Wind className="h-4 w-4" aria-hidden="true" />
                <span>Tiup Lilin &amp; Buat Harapan</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRelight}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Nyalakan Lilin Kembali</span>
              </button>
            )}
          </div>

          {/* Wish Reveal Card */}
          <AnimatePresence>
            {justBlown && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 rounded-xl border p-4 text-center"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="flex items-center justify-center gap-1.5 text-xs font-medium" style={{ color: 'var(--accent-highlight)' }}>
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pesan Harapan</span>
                </div>
                <p className="font-display mt-2 text-base italic leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  “{config.wishHighlight}”
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
