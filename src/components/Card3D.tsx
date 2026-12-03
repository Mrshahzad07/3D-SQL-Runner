import { type ReactNode, useRef } from 'react';

export type Card3DAccent = 'teal' | 'indigo' | 'cyan' | 'amber';

interface Card3DProps {
  children: ReactNode;
  accent?: Card3DAccent;
  className?: string;
  delay?: number;
  onClick?: () => void;
}

const ACCENT_MAP: Record<
  Card3DAccent,
  {
    borderHover: string;
    shadowHover: string;
    topSheen: string;
    ovalBg: string;
    spotlightBg: string;
  }
> = {
  teal: {
    borderHover: 'hover:border-[var(--accent-teal)]/75',
    shadowHover:
      'hover:shadow-[0_22px_44px_-14px_rgba(45,212,191,0.32),0_8px_18px_-6px_rgba(15,118,110,0.22)]',
    topSheen: 'from-[var(--accent-teal)] via-[var(--accent-cyan)] to-transparent',
    ovalBg: 'rgba(45, 212, 191, 0.24)',
    spotlightBg: 'rgba(45, 212, 191, 0.28)',
  },
  indigo: {
    borderHover: 'hover:border-[var(--accent-indigo)]/75',
    shadowHover:
      'hover:shadow-[0_22px_44px_-14px_rgba(139,140,246,0.34),0_8px_18px_-6px_rgba(79,70,229,0.22)]',
    topSheen: 'from-[var(--accent-indigo)] via-[var(--accent-teal)] to-transparent',
    ovalBg: 'rgba(139, 140, 246, 0.24)',
    spotlightBg: 'rgba(139, 140, 246, 0.28)',
  },
  cyan: {
    borderHover: 'hover:border-[var(--accent-cyan)]/75',
    shadowHover:
      'hover:shadow-[0_22px_44px_-14px_rgba(103,232,249,0.32),0_8px_18px_-6px_rgba(3,105,161,0.22)]',
    topSheen: 'from-[var(--accent-cyan)] via-[var(--accent-indigo)] to-transparent',
    ovalBg: 'rgba(103, 232, 249, 0.24)',
    spotlightBg: 'rgba(103, 232, 249, 0.28)',
  },
  amber: {
    borderHover: 'hover:border-[var(--accent-amber)]/75',
    shadowHover:
      'hover:shadow-[0_22px_44px_-14px_rgba(245,194,107,0.32),0_8px_18px_-6px_rgba(180,83,9,0.22)]',
    topSheen: 'from-[var(--accent-amber)] via-[var(--accent-teal)] to-transparent',
    ovalBg: 'rgba(245, 194, 107, 0.24)',
    spotlightBg: 'rgba(245, 194, 107, 0.28)',
  },
};

export function Card3D({ children, accent = 'teal', className = '', onClick }: Card3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const palette = ACCENT_MAP[accent];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

      const ry = (px - 0.5) * 10;
      const rx = (0.5 - py) * 9;

      el.style.setProperty('--card-rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--card-ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--card-rx', '0deg');
    el.style.setProperty('--card-ry', '0deg');
    el.style.setProperty('--spot-x', '50%');
    el.style.setProperty('--spot-y', '24%');
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      style={
        {
          '--card-rx': '0deg',
          '--card-ry': '0deg',
          '--spot-x': '50%',
          '--spot-y': '24%',
        } as React.CSSProperties
      }
      className={`card-3d-shell group relative h-full rounded-2xl border ${palette.shadowHover} ${palette.borderHover} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Top 3D Bevel Edge Highlight */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-5 top-0 h-[2px] rounded-full bg-gradient-to-r ${palette.topSheen} opacity-70 group-hover:opacity-100 transition-opacity duration-300`}
      />

      {/* Ambient Glowing Oval Aura */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(ellipse 74% 46% at 50% 8%, ${palette.ovalBg}, transparent 72%)`,
        }}
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-300"
      />

      {/* Cursor-Tracking Smooth Oval Spotlight */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(ellipse 250px 145px at var(--spot-x) var(--spot-y), ${palette.spotlightBg}, transparent 72%)`,
        }}
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      {/* Foreground Content Lifted in Z-Space */}
      <div
        style={{ transform: 'translateZ(18px)', transformStyle: 'preserve-3d' }}
        className="relative h-full"
      >
        {children}
      </div>
    </div>
  );
}
