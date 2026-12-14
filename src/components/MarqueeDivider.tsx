interface MarqueeDividerProps {
  recipientName: string;
  age: number;
}

export function MarqueeDivider({ recipientName, age }: MarqueeDividerProps) {
  const phrase = `Selamat Ulang Tahun ${recipientName} · Babak Ke-${age} · Kenangan Hangat · Doa Terbaik · `;
  const items = Array.from({ length: 6 }, () => phrase);

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-t border-b py-3 select-none"
      style={{
        borderColor: 'var(--border-hairline)',
        backgroundColor: 'var(--bg-subtle)',
        color: 'var(--text-muted)',
      }}
    >
      <div className="animate-marquee flex items-center whitespace-nowrap text-xs font-medium tracking-wide">
        {items.map((text, idx) => (
          <span key={idx} className="px-2">
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
