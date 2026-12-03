import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line, RoundedBox, Text } from '@react-three/drei';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import monoFontUrl from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff?url';
import type { CurveConnection, SceneLayout } from './layoutEngine';
import type { StepTraceFrame } from '../types/problem';
import type { ThemeMode } from '../store/useTheatreStore';
import { prefersReducedMotion } from '../utils/motion';
import { sampleTimerRef } from '../utils/threeTimer';

gsap.registerPlugin(useGSAP);

interface SceneEffectsProps {
  layout: SceneLayout;
  frame: StepTraceFrame;
  stepKey: string;
  theme: ThemeMode;
}

function CurvedConnector({ conn, isDark }: { conn: CurveConnection; isDark: boolean }) {
  const pulseRef = useRef<THREE.Mesh | null>(null);
  const timerRef = useRef<THREE.Timer | null>(null);
  const reduced = prefersReducedMotion();

  const { curve, points } = useMemo(() => {
    const c = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(...conn.start),
      new THREE.Vector3(...conn.mid),
      new THREE.Vector3(...conn.end)
    );
    const pts = c.getPoints(20).map((p) => [p.x, p.y, p.z] as [number, number, number]);
    return { curve: c, points: pts };
  }, [conn.start, conn.mid, conn.end]);

  const isDashed = conn.kind === 'join-miss' || conn.kind === 'filter-trace';
  const showPulse =
    conn.kind === 'import' ||
    conn.kind === 'join-match' ||
    conn.kind === 'join-preview' ||
    conn.kind === 'bucket';

  const lineColor = (() => {
    switch (conn.kind) {
      case 'import':
      case 'join-match':
      case 'bucket':
        return isDark ? '#2DD4BF' : '#0D9488';
      case 'join-preview':
        return isDark ? '#8B8CF6' : '#4F46E5';
      case 'filter-trace':
        return isDark ? '#C97A8E' : '#E11D48';
      case 'join-miss':
        return isDark ? '#64748B' : '#475569';
    }
  })();

  useFrame(() => {
    if (!pulseRef.current || !showPulse || reduced) return;
    const speed = conn.kind === 'import' ? 0.75 : 0.65;
    const t = (sampleTimerRef(timerRef) * speed) % 1;
    const pos = curve.getPoint(t);
    pulseRef.current.position.copy(pos);
  });

  return (
    <group>
      <Line
        points={points}
        color={lineColor}
        lineWidth={isDashed ? (isDark ? 1.2 : 1.6) : isDark ? 1.8 : 2.4}
        dashed={isDashed}
        dashSize={0.12}
        gapSize={0.09}
        transparent
        opacity={conn.kind === 'filter-trace' ? (isDark ? 0.5 : 0.78) : isDark ? 0.82 : 0.94}
      />

      {showPulse && (
        <mesh ref={pulseRef} position={conn.mid}>
          <sphereGeometry args={[0.056, 12, 12]} />
          <meshStandardMaterial
            color={lineColor}
            emissive={lineColor}
            emissiveIntensity={isDark ? 0.9 : 0.45}
          />
        </mesh>
      )}

      {conn.label && (conn.kind === 'join-preview' || conn.kind === 'import') && (
        <Text
          font={monoFontUrl}
          position={[conn.mid[0], conn.mid[1] + 0.18, conn.mid[2]]}
          fontSize={0.125}
          color={lineColor}
          anchorX="center"
          anchorY="middle"
          renderOrder={3}
        >
          {conn.label}
        </Text>
      )}
    </group>
  );
}

export function SceneEffects({ layout, frame, stepKey, theme }: SceneEffectsProps) {
  const beamRef = useRef<THREE.Group | null>(null);
  const reduced = prefersReducedMotion();
  const isDark = theme === 'dark';

  useGSAP(
    () => {
      if (!layout.showScanBeam || !beamRef.current) return;
      const { topY, bottomY } = layout.scanBeamRange;
      beamRef.current.position.y = topY;
      gsap.to(beamRef.current.position, {
        y: bottomY,
        duration: reduced ? 0.05 : 0.95,
        ease: 'power2.inOut',
      });
    },
    { dependencies: [stepKey, layout.showScanBeam] }
  );

  const teal = isDark ? '#2DD4BF' : '#0F766E';
  const indigo = isDark ? '#8B8CF6' : '#4F46E5';
  const amber = isDark ? '#F5C26B' : '#B45309';
  const cyan = isDark ? '#67E8F9' : '#0369A1';

  return (
    <group>
      {/* Sleek Disk Storage Platter */}
      {layout.showDiskPlatform && (
        <group position={layout.diskPlatformPos}>
          <RoundedBox args={[layout.diskPlatformWidth, 0.14, 1.9]} radius={0.04} smoothness={2}>
            <meshStandardMaterial
              color={isDark ? '#070B14' : '#E0E7FF'}
              emissive={isDark ? '#8B8CF6' : '#E0E7FF'}
              emissiveIntensity={isDark ? 0.18 : 0.42}
              roughness={0.5}
            />
          </RoundedBox>
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(layout.diskPlatformWidth, 0.14, 1.9)]} />
            <lineBasicMaterial color={indigo} transparent opacity={0.75} />
          </lineSegments>
          {/* Disk page platter discs */}
          {[-0.6, 0, 0.6].map((offsetX, i) => (
            <mesh key={i} position={[offsetX, 0.09, 0]} rotation={[0, 0, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.05, 24]} />
              <meshStandardMaterial
                color={isDark ? '#111827' : '#C7D2FE'}
                emissive={isDark ? '#2DD4BF' : '#C7D2FE'}
                emissiveIntensity={isDark ? 0.25 : 0.3}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Animated Scan Beam (WHERE / HAVING) */}
      {layout.showScanBeam && (
        <group ref={beamRef} position={[layout.scanBeamRange.x, layout.scanBeamRange.topY, 0.25]}>
          <mesh>
            <boxGeometry args={[layout.scanBeamRange.width, 0.05, 0.36]} />
            <meshStandardMaterial
              color={teal}
              emissive={isDark ? teal : '#000000'}
              emissiveIntensity={isDark ? 0.9 : 0}
              transparent
              opacity={0.9}
            />
          </mesh>
          {frame.conditionText && (
            <group position={[-layout.scanBeamRange.width / 2 - 0.18, 0.14, 0]}>
              <Text
                font={monoFontUrl}
                fontSize={0.15}
                color={teal}
                anchorX="right"
                anchorY="middle"
                renderOrder={3}
              >
                {frame.conditionText}
              </Text>
            </group>
          )}
        </group>
      )}

      {/* Smart Curved Connectivity Transitions */}
      {layout.curves.map((conn) => (
        <CurvedConnector key={conn.id} conn={conn} isDark={isDark} />
      ))}

      {/* GROUP BY Buckets + Hash Table Mini Panel */}
      {layout.buckets.length > 0 && (
        <group>
          {layout.buckets.map((bTarget) => (
            <group key={bTarget.bucket.key} position={bTarget.position}>
              <lineSegments>
                <edgesGeometry
                  args={[new THREE.BoxGeometry(bTarget.width, bTarget.height, bTarget.depth)]}
                />
                <lineBasicMaterial color={teal} transparent opacity={0.65} />
              </lineSegments>
              <Text
                font={monoFontUrl}
                position={[0, bTarget.height / 2 + 0.25, bTarget.depth / 2]}
                fontSize={0.17}
                color={amber}
                anchorX="center"
                anchorY="middle"
                renderOrder={3}
              >
                {bTarget.bucket.label}
              </Text>
            </group>
          ))}

          {/* Hash Table Mini Panel */}
          <group position={[layout.bounds.maxX - 1.35, 0.15, 0.2]}>
            <RoundedBox
              args={[2.5, Math.max(1.4, layout.buckets.length * 0.46 + 0.7), 0.12]}
              radius={0.04}
              smoothness={2}
            >
              <meshStandardMaterial
                color={isDark ? '#090E1A' : '#FFFFFF'}
                emissive={isDark ? '#8B8CF6' : '#FFFFFF'}
                emissiveIntensity={isDark ? 0.14 : 0.48}
              />
            </RoundedBox>
            <lineSegments>
              <edgesGeometry
                args={[
                  new THREE.BoxGeometry(
                    2.5,
                    Math.max(1.4, layout.buckets.length * 0.46 + 0.7),
                    0.12
                  ),
                ]}
              />
              <lineBasicMaterial color={indigo} transparent opacity={0.65} />
            </lineSegments>
            <Text
              font={monoFontUrl}
              position={[0, (layout.buckets.length * 0.46 + 0.7) / 2 - 0.26, 0.08]}
              fontSize={0.14}
              color={indigo}
              anchorX="center"
              anchorY="middle"
              renderOrder={3}
            >
              HASH TABLE
            </Text>
            {layout.buckets.map((b, i) => {
              const startY = (layout.buckets.length * 0.46) / 2 - 0.25;
              const y = startY - i * 0.42;
              return (
                <Text
                  key={b.bucket.key}
                  font={monoFontUrl}
                  position={[0, y, 0.08]}
                  fontSize={0.135}
                  color={cyan}
                  anchorX="center"
                  anchorY="middle"
                  renderOrder={3}
                >
                  {`${b.bucket.label} → #${b.bucket.hashSlot}`}
                </Text>
              );
            })}
          </group>
        </group>
      )}

      {/* LIMIT / OFFSET Translucent Window Frame */}
      {layout.showLimitWindow && layout.limitWindowBounds && (
        <group position={[layout.limitWindowBounds.x, layout.limitWindowBounds.y, 0.05]}>
          <RoundedBox
            args={[layout.limitWindowBounds.width, layout.limitWindowBounds.height, 0.34]}
            radius={0.05}
            smoothness={2}
          >
            <meshStandardMaterial
              color={teal}
              emissive={isDark ? teal : '#000000'}
              emissiveIntensity={isDark ? 0.25 : 0}
              transparent
              opacity={isDark ? 0.09 : 0.07}
              depthWrite={false}
            />
          </RoundedBox>
          <lineSegments>
            <edgesGeometry
              args={[
                new THREE.BoxGeometry(
                  layout.limitWindowBounds.width,
                  layout.limitWindowBounds.height,
                  0.34
                ),
              ]}
            />
            <lineBasicMaterial color={teal} />
          </lineSegments>
        </group>
      )}
    </group>
  );
}
