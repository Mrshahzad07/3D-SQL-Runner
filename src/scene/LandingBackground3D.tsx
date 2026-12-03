import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type { ThemeMode } from '../store/useTheatreStore';
import { prefersReducedMotion } from '../utils/motion';
import { sampleTimerRef } from '../utils/threeTimer';

interface LandingBackground3DProps {
  theme: ThemeMode;
}

interface CursorState {
  targetX: number;
  targetY: number;
  smoothX: number;
  smoothY: number;
  vx: number;
  vy: number;
  pulse: number;
  scrollNorm: number;
}

interface NodeSpec {
  pos: [number, number, number];
  scale: number;
  kind: 'db' | 'slab' | 'octa';
  colorDark: string;
  colorLight: string;
  speed: number;
}

const FLOATING_NODES: NodeSpec[] = [
  {
    pos: [-7.4, 3.6, -4.2],
    scale: 1.08,
    kind: 'db',
    colorDark: '#2DD4BF',
    colorLight: '#0F766E',
    speed: 0.7,
  },
  {
    pos: [7.6, 3.0, -4.8],
    scale: 1.12,
    kind: 'slab',
    colorDark: '#8B8CF6',
    colorLight: '#4338CA',
    speed: 0.55,
  },
  {
    pos: [-8.0, -2.5, -5.6],
    scale: 0.98,
    kind: 'octa',
    colorDark: '#67E8F9',
    colorLight: '#0284C7',
    speed: 0.85,
  },
  {
    pos: [8.1, -3.1, -4.5],
    scale: 1.04,
    kind: 'db',
    colorDark: '#F5C26B',
    colorLight: '#D97706',
    speed: 0.65,
  },
  {
    pos: [-3.6, -4.2, -6.8],
    scale: 0.88,
    kind: 'slab',
    colorDark: '#2DD4BF',
    colorLight: '#0F766E',
    speed: 0.75,
  },
  {
    pos: [4.0, 4.7, -7.0],
    scale: 0.94,
    kind: 'octa',
    colorDark: '#8B8CF6',
    colorLight: '#4338CA',
    speed: 0.6,
  },
];

// Shared edge geometry so it is never re-allocated on React re-renders
const SLAB_BOX_GEOMETRY = new THREE.BoxGeometry(1.45, 0.2, 0.65);
const SLAB_EDGES_GEOMETRY = new THREE.EdgesGeometry(SLAB_BOX_GEOMETRY);

function FloatingSqlNode({
  spec,
  isDark,
  cursorRef,
}: {
  spec: NodeSpec;
  isDark: boolean;
  cursorRef: React.MutableRefObject<CursorState>;
}) {
  const outerRef = useRef<THREE.Group | null>(null);
  const spinRef = useRef<THREE.Group | null>(null);
  const timerRef = useRef<THREE.Timer | null>(null);
  const offsetRef = useRef({ x: 0, y: 0, z: 0, extraSpin: 0, scaleBoost: 1 });
  const reduced = prefersReducedMotion();
  const color = isDark ? spec.colorDark : spec.colorLight;

  useFrame((_, delta) => {
    if (!outerRef.current || !spinRef.current) return;
    if (reduced) return;

    const dt = Math.min(delta, 0.05);
    const t = sampleTimerRef(timerRef) * spec.speed;
    const c = cursorRef.current;

    // Cursor projected into approximate node depth plane
    const cursorWorldX = c.smoothX * 10.5;
    const cursorWorldY = c.smoothY * 6.2;

    const dx = spec.pos[0] - cursorWorldX;
    const dy = spec.pos[1] - cursorWorldY;
    const distSq = dx * dx + dy * dy;
    const influenceRadiusSq = 34;

    let targetOffX = 0;
    let targetOffY = Math.sin(t * 1.15) * 0.32;
    let targetOffZ = 0;
    let targetScale = spec.scale;

    if (distSq < influenceRadiusSq) {
      const dist = Math.max(0.45, Math.sqrt(distSq));
      const strength = 1 - dist / Math.sqrt(influenceRadiusSq);
      // Elastic deflection away from cursor + swirl lift toward camera
      targetOffX = (dx / dist) * strength * 1.45;
      targetOffY += (dy / dist) * strength * 1.15;
      targetOffZ = strength * 1.25;
      targetScale = spec.scale * (1 + strength * 0.24);
      offsetRef.current.extraSpin += strength * (Math.abs(c.vx) + Math.abs(c.vy) + 0.35) * dt * 5.2;
    }

    if (c.pulse > 0.01) {
      targetOffZ += c.pulse * 0.7;
      offsetRef.current.extraSpin += c.pulse * dt * 4.0;
    }

    offsetRef.current.extraSpin *= Math.pow(0.2, dt);
    const lerpAmt = 1 - Math.exp(-7 * dt);

    offsetRef.current.x = THREE.MathUtils.lerp(offsetRef.current.x, targetOffX, lerpAmt);
    offsetRef.current.y = THREE.MathUtils.lerp(offsetRef.current.y, targetOffY, lerpAmt);
    offsetRef.current.z = THREE.MathUtils.lerp(offsetRef.current.z, targetOffZ, lerpAmt);
    offsetRef.current.scaleBoost = THREE.MathUtils.lerp(
      offsetRef.current.scaleBoost,
      targetScale,
      lerpAmt
    );

    outerRef.current.position.set(
      spec.pos[0] + offsetRef.current.x,
      spec.pos[1] + offsetRef.current.y,
      spec.pos[2] + offsetRef.current.z
    );
    outerRef.current.scale.setScalar(offsetRef.current.scaleBoost);

    spinRef.current.rotation.y += dt * (0.42 * spec.speed + offsetRef.current.extraSpin);
    spinRef.current.rotation.x = THREE.MathUtils.lerp(
      spinRef.current.rotation.x,
      Math.sin(t * 0.55) * 0.22 - c.smoothY * 0.18,
      lerpAmt
    );
  });

  return (
    <group ref={outerRef} position={spec.pos} scale={spec.scale}>
      <group ref={spinRef}>
        {spec.kind === 'db' && (
          <group>
            {[-0.36, 0, 0.36].map((dy, i) => (
              <group key={i} position={[0, dy, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.72, 0.72, 0.22, 24]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={isDark ? 0.38 : 0.24}
                    transparent
                    opacity={isDark ? 0.28 : 0.38}
                    roughness={0.22}
                    metalness={0.48}
                  />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.11, 0]}>
                  <ringGeometry args={[0.66, 0.72, 28]} />
                  <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={isDark ? 0.8 : 0.88}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {spec.kind === 'slab' && (
          <group>
            {[-0.32, 0, 0.32].map((dy, i) => (
              <group key={i} position={[0, dy, 0]}>
                <RoundedBox args={[1.45, 0.2, 0.65]} radius={0.04} smoothness={2}>
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={isDark ? 0.34 : 0.22}
                    transparent
                    opacity={isDark ? 0.26 : 0.36}
                    roughness={0.25}
                    metalness={0.35}
                  />
                </RoundedBox>
                <lineSegments geometry={SLAB_EDGES_GEOMETRY}>
                  <lineBasicMaterial color={color} transparent opacity={isDark ? 0.7 : 0.88} />
                </lineSegments>
              </group>
            ))}
          </group>
        )}

        {spec.kind === 'octa' && (
          <group>
            <mesh>
              <octahedronGeometry args={[0.72, 0]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isDark ? 0.48 : 0.28}
                wireframe
                transparent
                opacity={isDark ? 0.68 : 0.78}
              />
            </mesh>
            <mesh>
              <octahedronGeometry args={[0.42, 0]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isDark ? 0.4 : 0.25}
                transparent
                opacity={isDark ? 0.24 : 0.32}
                roughness={0.2}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

function AmbientSqlCosmos({
  theme,
  cursorRef,
}: {
  theme: ThemeMode;
  cursorRef: React.MutableRefObject<CursorState>;
}) {
  const rigRef = useRef<THREE.Group | null>(null);
  const ring1Ref = useRef<THREE.Mesh | null>(null);
  const ring2Ref = useRef<THREE.Mesh | null>(null);
  const cursorRingRef = useRef<THREE.Mesh | null>(null);
  const pointsRef = useRef<THREE.Points | null>(null);
  const timerRef = useRef<THREE.Timer | null>(null);
  const reduced = prefersReducedMotion();
  const isDark = theme === 'dark';

  const particleSeeds = useMemo(() => {
    const count = 140;
    const base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = i * 2.3999632;
      const r = 3.0 + ((i * 73) % 100) * 0.115;
      base[i * 3] = Math.cos(phi) * r;
      base[i * 3 + 1] = (((i * 37) % 100) / 100 - 0.5) * 14.5;
      base[i * 3 + 2] = -2 - ((i * 29) % 11);
    }
    return base;
  }, []);

  const initialParticleBuffer = useMemo(() => new Float32Array(particleSeeds), [particleSeeds]);

  useFrame((_, delta) => {
    if (reduced) return;
    const dt = Math.min(delta, 0.05);
    const t = sampleTimerRef(timerRef);
    const c = cursorRef.current;

    // Frame-rate independent exponential smoothing of global cursor
    const smoothK = 1 - Math.exp(-9.5 * dt);
    const prevX = c.smoothX;
    const prevY = c.smoothY;
    c.smoothX = THREE.MathUtils.lerp(c.smoothX, c.targetX, smoothK);
    c.smoothY = THREE.MathUtils.lerp(c.smoothY, c.targetY, smoothK);
    c.vx = (c.smoothX - prevX) / Math.max(dt, 0.008);
    c.vy = (c.smoothY - prevY) / Math.max(dt, 0.008);
    c.pulse *= Math.exp(-4.5 * dt);

    if (rigRef.current) {
      const targetRotY = c.smoothX * 0.16;
      const targetRotX = -c.smoothY * 0.11;
      const targetY = c.scrollNorm * 1.9;
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetRotY,
        smoothK
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        targetRotX,
        smoothK
      );
      rigRef.current.position.y = THREE.MathUtils.lerp(rigRef.current.position.y, targetY, smoothK);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.11 + c.smoothX * 0.35;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.08 - c.smoothY * 0.3;
    }

    // Playable glowing 3D cursor halo following the mouse
    if (cursorRingRef.current) {
      const cwX = c.smoothX * 9.5;
      const cwY = c.smoothY * 5.2 - c.scrollNorm * 1.9;
      cursorRingRef.current.position.x = THREE.MathUtils.lerp(
        cursorRingRef.current.position.x,
        cwX,
        smoothK
      );
      cursorRingRef.current.position.y = THREE.MathUtils.lerp(
        cursorRingRef.current.position.y,
        cwY,
        smoothK
      );
      cursorRingRef.current.rotation.x = Math.PI * 0.32 + c.smoothY * 0.45;
      cursorRingRef.current.rotation.y = c.smoothX * 0.55;
      cursorRingRef.current.rotation.z = t * 0.9;
      const ringScale = 1 + c.pulse * 0.55;
      cursorRingRef.current.scale.setScalar(ringScale);
    }

    // Playable particle swirl + ripple around the mouse cursor
    if (pointsRef.current) {
      const posAttr = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const cwX = c.smoothX * 10.0;
      const cwY = c.smoothY * 5.6;
      const count = posAttr.count;

      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const bx = particleSeeds[idx];
        const by = particleSeeds[idx + 1];
        const bz = particleSeeds[idx + 2];

        // Gentle orbital drift
        const driftX = Math.sin(t * 0.35 + i * 0.41) * 0.25;
        const driftY = Math.cos(t * 0.3 + i * 0.37) * 0.25;

        let tx = bx + driftX;
        let ty = by + driftY;
        let tz = bz;

        const dx = tx - cwX;
        const dy = ty - cwY;
        const distSq = dx * dx + dy * dy;

        if (distSq < 20) {
          const dist = Math.max(0.35, Math.sqrt(distSq));
          const push = (1 - dist / Math.sqrt(20)) * (1.2 + c.pulse * 1.4);
          // Radial swirl + elastic lift toward camera
          tx += (dx / dist) * push + (-dy / dist) * push * 0.45;
          ty += (dy / dist) * push + (dx / dist) * push * 0.45;
          tz += push * 1.1;
        }

        posAttr.setXYZ(
          i,
          THREE.MathUtils.lerp(posAttr.getX(i), tx, smoothK),
          THREE.MathUtils.lerp(posAttr.getY(i), ty, smoothK),
          THREE.MathUtils.lerp(posAttr.getZ(i), tz, smoothK)
        );
      }
      posAttr.needsUpdate = true;
    }
  });

  const primaryTone = isDark ? '#2DD4BF' : '#0F766E';
  const secondaryTone = isDark ? '#8B8CF6' : '#4338CA';

  return (
    <>
      <ambientLight intensity={isDark ? 0.85 : 1.32} />
      <directionalLight position={[6, 8, 10]} intensity={isDark ? 1.15 : 1.1} color="#FFFFFF" />
      <pointLight position={[-6, -4, 4]} intensity={isDark ? 0.75 : 0.45} color={primaryTone} />
      <pointLight position={[6, 4, 2]} intensity={isDark ? 0.75 : 0.45} color={secondaryTone} />

      <group ref={rigRef}>
        {/* Tilted Orbital Data Rings */}
        <mesh ref={ring1Ref} position={[0, 0.4, -7]} rotation={[Math.PI * 0.36, 0.22, 0]}>
          <torusGeometry args={[7.4, 0.028, 16, 110]} />
          <meshBasicMaterial color={primaryTone} transparent opacity={isDark ? 0.3 : 0.34} />
        </mesh>
        <mesh ref={ring2Ref} position={[0, -0.6, -8.5]} rotation={[-Math.PI * 0.32, -0.3, 0.4]}>
          <torusGeometry args={[9.2, 0.025, 16, 110]} />
          <meshBasicMaterial color={secondaryTone} transparent opacity={isDark ? 0.26 : 0.28} />
        </mesh>

        {/* Cursor-Tracking 3D Orbital Halo */}
        <mesh ref={cursorRingRef} position={[0, 0, -3.4]}>
          <torusGeometry args={[1.15, 0.024, 14, 64]} />
          <meshBasicMaterial color={primaryTone} transparent opacity={isDark ? 0.42 : 0.48} />
        </mesh>

        {/* Spatial Perspective Floor Lattice */}
        <gridHelper
          args={[48, 34, isDark ? '#1E3A5F' : '#64748B', isDark ? '#0D1E36' : '#CBD5E1']}
          position={[0, -5.8, -6]}
          rotation={[0.08, 0, 0]}
        />

        {/* Cursor-Interactive Floating 3D SQL Nodes */}
        {FLOATING_NODES.map((node, idx) => (
          <FloatingSqlNode key={idx} spec={node} isDark={isDark} cursorRef={cursorRef} />
        ))}

        {/* Playable Tuple Particle Constellation */}
        <points ref={pointsRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[initialParticleBuffer, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={isDark ? 0.1 : 0.115}
            color={primaryTone}
            transparent
            opacity={isDark ? 0.72 : 0.75}
            sizeAttenuation
          />
        </points>
      </group>
    </>
  );
}

export const LandingBackground3D = memo(function LandingBackground3D({
  theme,
}: LandingBackground3DProps) {
  const isDark = theme === 'dark';
  const cursorRef = useRef<CursorState>({
    targetX: 0,
    targetY: 0,
    smoothX: 0,
    smoothY: 0,
    vx: 0,
    vy: 0,
    pulse: 0,
    scrollNorm: 0,
  });

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      cursorRef.current.targetX = (e.clientX / w) * 2 - 1;
      cursorRef.current.targetY = -((e.clientY / h) * 2 - 1);
    };

    const handlePointerDown = () => {
      cursorRef.current.pulse = 1;
    };

    const handleScroll = () => {
      cursorRef.current.scrollNorm = Math.min(
        1.5,
        window.scrollY / Math.max(600, window.innerHeight)
      );
    };

    handleScroll();
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-0 pointer-events-none transition-colors duration-500 ${
        isDark
          ? 'bg-gradient-to-br from-[#030A18] via-[#07162B] to-[#081226]'
          : 'bg-gradient-to-br from-[#DCEAFE] via-[#F2F8FF] to-[#CCFBF1]'
      }`}
    >
      {/* Crisp non-blur radial ambient gradients so scrolling remains 60fps */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 58% 44% at 24% 16%, rgba(45,212,191,0.16), transparent 70%), radial-gradient(ellipse 54% 46% at 80% 62%, rgba(139,140,246,0.16), transparent 70%)'
            : 'radial-gradient(ellipse 62% 48% at 22% 16%, rgba(13,148,136,0.22), transparent 68%), radial-gradient(ellipse 56% 48% at 82% 58%, rgba(79,70,229,0.2), transparent 68%)',
        }}
      />

      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 12], fov: 46, near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <AmbientSqlCosmos theme={theme} cursorRef={cursorRef} />
      </Canvas>
    </div>
  );
});
