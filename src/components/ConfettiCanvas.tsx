import { useEffect, useRef } from 'react';

interface ConfettiCanvasProps {
  burstKey: number;
  palette: 'midnight-blue' | 'ivory-rose' | 'midnight-gold' | 'sage-linen';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  rotation: number;
  vr: number;
  color: string;
  alpha: number;
}

const PALETTE_COLORS: Record<ConfettiCanvasProps['palette'], string[]> = {
  'midnight-blue': ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#E2E8F0', '#38BDF8'],
  'ivory-rose': ['#BE123C', '#E11D48', '#F43F5E', '#D97706', '#F59E0B', '#FDE68A'],
  'midnight-gold': ['#E5A93C', '#FDE68A', '#F59E0B', '#FB7185', '#FFFBEB', '#D97706'],
  'sage-linen': ['#2D6A4F', '#52B788', '#D97706', '#F4A261', '#E9C46A', '#1B4332'],
};

export function ConfettiCanvas({ burstKey, palette }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (burstKey === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const colors = PALETTE_COLORS[palette];
    const width = window.innerWidth;
    const height = window.innerHeight;

    const newParticles: Particle[] = [];
    const count = 95;
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? width * 0.25 + (Math.random() - 0.5) * 180 : width * 0.75 + (Math.random() - 0.5) * 180;
      const originY = height * 0.35 + (Math.random() - 0.5) * 80;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 5 + Math.random() * 9;

      newParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 6 + Math.random() * 6,
        aspect: 0.45 + Math.random() * 0.55,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.18,
        color: colors[i % colors.length],
        alpha: 1,
      });
    }

    particlesRef.current = [...particlesRef.current, ...newParticles];

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0.03 && p.y < window.innerHeight + 60);

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22; // gentle gravity
        p.vx *= 0.99; // air drag
        p.rotation += p.vr;
        if (p.y > window.innerHeight * 0.7) {
          p.alpha *= 0.96;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, (-p.size * p.aspect) / 2, p.size, p.size * p.aspect);
        ctx.restore();
      }

      if (particlesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [burstKey, palette]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
