import type { Card3DAccent } from './Card3D';

export type Visual3DVariant =
  | 'modules-stack'
  | 'cube-matrix'
  | 'db-cylinder'
  | 'study-gem'
  | 'execution-pipeline'
  | 'join-bridges'
  | 'crud-blocks'
  | 'filter-sieve'
  | 'pan-stage'
  | 'celebration-trophy'
  | 'theme-prism'
  | 'hash-buckets'
  | 'subquery-nested'
  | 'window-tiers'
  | 'data-scrub';

interface SqlVisual3DProps {
  variant: Visual3DVariant;
  accent?: Card3DAccent;
  size?: 'sm' | 'md';
}

const ACCENT_HEX: Record<Card3DAccent, { main: string; secondary: string; soft: string }> = {
  teal: {
    main: 'var(--accent-teal)',
    secondary: 'var(--accent-cyan)',
    soft: 'rgba(45, 212, 191, 0.28)',
  },
  indigo: {
    main: 'var(--accent-indigo)',
    secondary: 'var(--accent-teal)',
    soft: 'rgba(139, 140, 246, 0.28)',
  },
  cyan: {
    main: 'var(--accent-cyan)',
    secondary: 'var(--accent-indigo)',
    soft: 'rgba(103, 232, 249, 0.28)',
  },
  amber: {
    main: 'var(--accent-amber)',
    secondary: 'var(--accent-teal)',
    soft: 'rgba(245, 194, 107, 0.28)',
  },
};

function Cube3DMini({
  sizePx = 28,
  borderColor,
  fillBg,
  innerGlow,
}: {
  sizePx?: number;
  borderColor: string;
  fillBg: string;
  innerGlow?: string;
}) {
  const half = sizePx / 2;
  const faceStyle: React.CSSProperties = {
    position: 'absolute',
    width: `${sizePx}px`,
    height: `${sizePx}px`,
    border: `1.5px solid ${borderColor}`,
    background: fillBg,
    borderRadius: '4px',
    boxShadow: `inset 0 0 10px ${fillBg}`,
    backfaceVisibility: 'visible',
  };

  return (
    <div
      style={{
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        position: 'relative',
      }}
      className="sql-3d-spin-cube"
    >
      <div style={{ ...faceStyle, transform: `translateZ(${half}px)` }} />
      <div style={{ ...faceStyle, transform: `rotateY(180deg) translateZ(${half}px)` }} />
      <div style={{ ...faceStyle, transform: `rotateY(90deg) translateZ(${half}px)` }} />
      <div style={{ ...faceStyle, transform: `rotateY(-90deg) translateZ(${half}px)` }} />
      <div style={{ ...faceStyle, transform: `rotateX(90deg) translateZ(${half}px)` }} />
      <div style={{ ...faceStyle, transform: `rotateX(-90deg) translateZ(${half}px)` }} />
      {innerGlow && (
        <div
          style={{
            position: 'absolute',
            inset: '25%',
            borderRadius: '9999px',
            background: innerGlow,
            filter: 'blur(3px)',
          }}
        />
      )}
    </div>
  );
}

function IsometricPlate({
  width,
  height,
  depthPx,
  color,
  glow,
  zOffset,
}: {
  width: number;
  height: number;
  depthPx: number;
  color: string;
  glow: string;
  zOffset: number;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: '6px',
        border: `1.5px solid ${color}`,
        background: `linear-gradient(135deg, ${glow}, var(--landing-plate-tint))`,
        boxShadow: `0 ${depthPx}px 0 -1px ${glow}, 0 6px 14px -4px ${glow}`,
        transform: `rotateX(56deg) rotateZ(-36deg) translateZ(${zOffset}px)`,
      }}
    />
  );
}

export function SqlVisual3D({ variant, accent = 'teal', size = 'md' }: SqlVisual3DProps) {
  const colors = ACCENT_HEX[accent];
  const boxDims = size === 'sm' ? 'w-16 h-16' : 'w-20 h-20';

  return (
    <div
      aria-hidden="true"
      style={{ perspective: '700px' }}
      className={`relative ${boxDims} shrink-0 flex items-center justify-center select-none sql-preserve-3d`}
    >
      {/* Glowing Elliptical Floor Oval Shadow (zero CSS blur pass for 60fps scroll) */}
      <div
        style={{
          background: `radial-gradient(ellipse at center, ${colors.soft} 0%, transparent 72%)`,
        }}
        className="absolute bottom-0.5 inset-x-1 h-7 rounded-full sql-oval-pulse pointer-events-none"
      />

      {/* Primary Spinning 3D Tilted Orbital Oval Halo */}
      <div
        style={{
          borderColor: colors.main,
          boxShadow: `0 0 12px ${colors.soft}`,
        }}
        className="absolute bottom-1 w-[88%] h-[88%] rounded-full border-[1.5px] opacity-55 group-hover:opacity-95 transition-opacity sql-oval-ring pointer-events-none"
      >
        <span
          style={{
            backgroundColor: colors.secondary,
            boxShadow: `0 0 8px ${colors.secondary}`,
          }}
          className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
        />
      </div>

      {/* Counter-angled Inner Oval Ring */}
      <div
        style={{
          borderColor: colors.secondary,
          transform: 'rotateX(68deg) rotateY(-14deg) scale(0.76)',
        }}
        className="absolute bottom-1.5 w-[82%] h-[82%] rounded-full border border-dashed opacity-45 group-hover:opacity-85 group-hover:scale-90 transition-all duration-300 pointer-events-none"
      />

      {/* Floating 3D Object Stage */}
      <div className="relative z-10 w-full h-full flex items-center justify-center sql-3d-float group-hover:scale-110 transition-transform duration-300">
        {variant === 'modules-stack' && (
          <div className="relative w-12 h-12 flex items-center justify-center sql-preserve-3d">
            <IsometricPlate
              width={36}
              height={26}
              depthPx={4}
              color={colors.secondary}
              glow={colors.soft}
              zOffset={-8}
            />
            <IsometricPlate
              width={36}
              height={26}
              depthPx={4}
              color={colors.main}
              glow={colors.soft}
              zOffset={2}
            />
            <IsometricPlate
              width={36}
              height={26}
              depthPx={5}
              color={colors.main}
              glow={colors.soft}
              zOffset={12}
            />
          </div>
        )}

        {variant === 'cube-matrix' && (
          <Cube3DMini
            sizePx={size === 'sm' ? 24 : 28}
            borderColor={colors.main}
            fillBg={colors.soft}
            innerGlow={colors.secondary}
          />
        )}

        {variant === 'db-cylinder' && (
          <div className="relative flex flex-col items-center justify-center -space-y-1.5 sql-preserve-3d">
            {[0, 1, 2].map((ring) => (
              <div
                key={ring}
                style={{
                  borderColor: ring === 0 ? colors.secondary : colors.main,
                  background: `linear-gradient(180deg, ${colors.soft}, var(--landing-plate-tint))`,
                  boxShadow: `0 4px 10px -2px ${colors.soft}, inset 0 1px 0 rgba(255,255,255,0.35)`,
                }}
                className="w-10 h-4 rounded-[100%] border-[1.5px] transition-transform duration-300 group-hover:translate-y-[-1px]"
              />
            ))}
          </div>
        )}

        {variant === 'study-gem' && (
          <div className="relative flex items-center justify-center sql-preserve-3d">
            <div
              style={{
                borderColor: colors.main,
                background: `linear-gradient(135deg, ${colors.soft}, transparent 80%)`,
                boxShadow: `0 0 16px ${colors.soft}`,
                transform: 'rotate(45deg) rotateX(18deg) rotateY(18deg)',
              }}
              className="w-8 h-8 rounded-md border-[1.75px]"
            />
            <div
              style={{
                borderColor: colors.secondary,
                transform: 'rotate(45deg) scale(0.65) translateZ(12px)',
              }}
              className="absolute w-7 h-7 rounded-sm border opacity-85"
            />
          </div>
        )}

        {variant === 'execution-pipeline' && (
          <div className="relative flex flex-col items-center gap-1 sql-preserve-3d">
            {[
              { w: 'w-11', z: 'translateZ(6px)' },
              { w: 'w-9', z: 'translateZ(14px)' },
              { w: 'w-7', z: 'translateZ(22px)' },
            ].map((bar, idx) => (
              <div
                key={idx}
                style={{
                  borderColor: idx === 2 ? colors.secondary : colors.main,
                  background: `linear-gradient(90deg, ${colors.soft}, transparent)`,
                  boxShadow: `0 3px 0 -1px ${colors.soft}`,
                  transform: `rotateX(26deg) rotateY(-18deg) ${bar.z}`,
                }}
                className={`${bar.w} h-2.5 rounded-sm border`}
              />
            ))}
          </div>
        )}

        {variant === 'join-bridges' && (
          <div className="relative flex items-center justify-center gap-3 sql-preserve-3d">
            <div
              style={{
                borderColor: colors.main,
                background: colors.soft,
                transform: 'rotateY(24deg) translateZ(10px)',
                boxShadow: `2px 3px 0 ${colors.soft}`,
              }}
              className="w-4 h-8 rounded-sm border-[1.5px]"
            />
            <div
              style={{
                borderColor: colors.secondary,
                boxShadow: `0 0 10px ${colors.soft}`,
              }}
              className="w-5 h-3 border-t-2 border-dashed rounded-t-full -mx-2"
            />
            <div
              style={{
                borderColor: colors.secondary,
                background: colors.soft,
                transform: 'rotateY(-24deg) translateZ(10px)',
                boxShadow: `-2px 3px 0 ${colors.soft}`,
              }}
              className="w-4 h-8 rounded-sm border-[1.5px]"
            />
          </div>
        )}

        {variant === 'crud-blocks' && (
          <div className="relative w-12 h-11 flex items-center justify-center sql-preserve-3d">
            <IsometricPlate
              width={36}
              height={26}
              depthPx={4}
              color={colors.main}
              glow={colors.soft}
              zOffset={0}
            />
            <div className="flex gap-1 -translate-y-2 transition-transform duration-300 group-hover:-translate-y-3">
              {[0, 1, 2].map((b) => (
                <div
                  key={b}
                  style={{
                    borderColor: b === 2 ? colors.secondary : colors.main,
                    background: colors.soft,
                    transform: 'rotateX(22deg) rotateY(-20deg)',
                    boxShadow: `1px 2px 0 ${colors.soft}`,
                  }}
                  className="w-2.5 h-3.5 rounded-[3px] border"
                />
              ))}
            </div>
          </div>
        )}

        {variant === 'filter-sieve' && (
          <div className="relative flex flex-col items-center justify-center -space-y-1 sql-preserve-3d">
            {[36, 26, 16].map((w, idx) => (
              <div
                key={w}
                style={{
                  width: `${w}px`,
                  height: `${w * 0.44}px`,
                  borderColor: idx === 1 ? colors.secondary : colors.main,
                  background: colors.soft,
                  transform: 'rotateX(48deg)',
                }}
                className="rounded-full border-[1.5px]"
              />
            ))}
            <span
              style={{
                background: colors.secondary,
                boxShadow: `0 0 10px ${colors.secondary}`,
              }}
              className="w-2 h-2 rounded-full mt-1"
            />
          </div>
        )}

        {variant === 'pan-stage' && (
          <div className="relative flex items-center justify-center sql-preserve-3d">
            <div
              style={{
                borderColor: colors.main,
                background: `linear-gradient(135deg, ${colors.soft}, transparent)`,
                transform: 'rotateX(46deg) rotateZ(-22deg)',
                boxShadow: `0 5px 0 -1px ${colors.soft}`,
              }}
              className="w-11 h-7 rounded-md border-[1.5px] flex items-center justify-center"
            >
              <div
                style={{ borderColor: colors.secondary }}
                className="w-6 h-2 rounded-sm border border-dashed"
              />
            </div>
          </div>
        )}

        {variant === 'celebration-trophy' && (
          <div className="relative flex flex-col items-center justify-center sql-preserve-3d">
            <div
              style={{
                borderColor: colors.main,
                background: `linear-gradient(135deg, ${colors.soft}, rgba(255,255,255,0.12))`,
                boxShadow: `0 0 16px ${colors.soft}`,
                transform: 'rotateX(16deg) rotateY(-16deg)',
              }}
              className="w-7 h-7 rounded-t-md rounded-b-xl border-[1.75px] flex items-center justify-center"
            >
              <span
                style={{ backgroundColor: colors.secondary }}
                className="w-2 h-2 rounded-full"
              />
            </div>
            <div
              style={{ borderColor: colors.main, background: colors.soft }}
              className="w-4 h-1.5 rounded-full border mt-1"
            />
          </div>
        )}

        {variant === 'theme-prism' && (
          <div className="relative flex items-center justify-center sql-preserve-3d">
            <div
              style={{
                borderColor: colors.main,
                background: `linear-gradient(90deg, ${colors.soft} 50%, rgba(15,23,42,0.55) 50%)`,
                transform: 'rotateY(-22deg) rotateZ(12deg)',
                boxShadow: `0 0 16px ${colors.soft}`,
              }}
              className="w-8 h-8 rounded-lg border-[1.75px]"
            />
          </div>
        )}

        {variant === 'hash-buckets' && (
          <div
            style={{ transform: 'rotateX(22deg) rotateY(-22deg)' }}
            className="flex items-end gap-1 sql-preserve-3d"
          >
            {[16, 28, 22].map((h, i) => (
              <div
                key={i}
                style={{
                  height: `${h}px`,
                  borderColor: i === 1 ? colors.secondary : colors.main,
                  background: `linear-gradient(180deg, ${colors.soft}, transparent)`,
                  boxShadow: `2px 2px 0 ${colors.soft}`,
                }}
                className="w-2.5 rounded-t-sm border-[1.5px]"
              />
            ))}
          </div>
        )}

        {variant === 'subquery-nested' && (
          <div className="relative flex items-center justify-center sql-preserve-3d">
            <Cube3DMini
              sizePx={30}
              borderColor={colors.main}
              fillBg="rgba(45, 212, 191, 0.08)"
              innerGlow={colors.secondary}
            />
            <div
              style={{
                borderColor: colors.secondary,
                background: colors.soft,
                transform: 'rotateX(-24deg) rotateY(32deg)',
              }}
              className="absolute w-3.5 h-3.5 rounded-sm border"
            />
          </div>
        )}

        {variant === 'window-tiers' && (
          <div
            style={{ transform: 'rotateX(24deg) rotateY(-24deg)' }}
            className="flex items-end gap-1 sql-preserve-3d"
          >
            {[
              { h: 16, c: colors.main },
              { h: 28, c: colors.secondary },
              { h: 21, c: colors.main },
            ].map((tier, idx) => (
              <div
                key={idx}
                style={{
                  height: `${tier.h}px`,
                  borderColor: tier.c,
                  background: colors.soft,
                  boxShadow: `2px 3px 0 ${colors.soft}`,
                }}
                className="w-3 rounded-t-sm border-[1.5px]"
              />
            ))}
          </div>
        )}

        {variant === 'data-scrub' && (
          <div className="relative flex items-center justify-center sql-preserve-3d">
            <IsometricPlate
              width={34}
              height={24}
              depthPx={4}
              color={colors.main}
              glow={colors.soft}
              zOffset={0}
            />
            <div
              style={{
                background: colors.secondary,
                boxShadow: `0 0 12px ${colors.secondary}`,
                transform: 'rotateZ(-36deg) translateZ(12px)',
              }}
              className="w-10 h-0.5 rounded-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}
