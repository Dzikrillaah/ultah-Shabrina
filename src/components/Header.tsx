import { Menu, PartyPopper, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  isRecipientMode: boolean;
  onOpenCustomize: () => void;
  onTriggerConfetti: () => void;
}

export function Header({ isRecipientMode, onOpenCustomize, onTriggerConfetti }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '#beranda', label: 'Beranda' },
    { href: '#ucapan', label: 'Ucapan' },
    { href: '#galeri', label: 'Galeri' },
  ];

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-200"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="#beranda"
          className="font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ color: 'var(--text-primary)' }}
        >
          Hari Istimewa
        </a>

        {/* Zone 2: Clean single-line nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1 underline-offset-4 hover:underline transition-colors duration-150"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          {isRecipientMode ? (
            <button
              type="button"
              onClick={onTriggerConfetti}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ backgroundColor: 'var(--accent-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent-primary)';
              }}
            >
              <PartyPopper className="h-4 w-4" aria-hidden="true" />
              <span>Rayakan</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCustomize}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ backgroundColor: 'var(--accent-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent-primary)';
              }}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Sesuaikan Kartu</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Menu seluler"
          className="md:hidden border-t px-5 py-3 flex items-center justify-between gap-2 overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-secondary)',
          }}
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] inline-flex items-center px-3 text-sm font-medium whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
