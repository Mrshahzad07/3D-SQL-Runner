import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { StepTraceFrame } from '../types/problem';
import type { ThemeMode } from '../store/useTheatreStore';
import { computeSceneLayout } from './layoutEngine';
import { SlabHeader3D } from './SlabHeader3D';
import { SqlRow3D } from './SqlRow3D';
import { SceneEffects } from './SceneEffects';
import { prefersReducedMotion } from '../utils/motion';
import { sampleTimerRef } from '../utils/threeTimer';

interface LandingHero3DProps {
  problemId: number;
  frame: StepTraceFrame;
  prevFrame?: StepTraceFrame;
  theme: ThemeMode;
}

function ShowcaseStage({ problemId, frame, prevFrame, theme }: LandingHero3DProps) {
  const rigRef = useRef<THREE.Group | null>(null);
  const timerRef = useRef<THREE.Timer | null>(null);
  const reduced = prefersReducedMotion();
  const isDark = theme === 'dark';

  const layout = useMemo(() => computeSceneLayout(frame), [frame]);
  const prevLayout = useMemo(() => (prevFrame ? computeSceneLayout(prevFrame) : null), [prevFrame]);

  const prevPosLookup = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    if (!prevLayout) return map;
    for (const r of prevLayout.primaryRows) map.set(r.id, r.position);
    for (const r of prevLayout.secondaryRows) map.set(r.id, r.position);
    return map;
  }, [prevLayout]);

  const contentW = Math.max(4.5, layout.bounds.maxX - layout.bounds.minX);
  const contentH = Math.max(3.2, layout.bounds.maxY - layout.bounds.minY);
  const autoScale = Math.min(1, 8.2 / Math.max(contentW * 0.85, contentH * 1.15));
  const centerX = (layout.bounds.minX + layout.bounds.maxX) / 2;
  const centerY = (layout.bounds.minY + layout.bounds.maxY) / 2;

  useFrame(({ pointer }) => {
    if (!rigRef.current) return;
    const targetX = -centerX * autoScale;
    const targetY = -centerY * autoScale;

    if (reduced) {
      rigRef.current.scale.set(autoScale, autoScale, autoScale);
      rigRef.current.position.set(targetX, targetY, 0);
      return;
    }

    const t = sampleTimerRef(timerRef);
    const targetRotY = pointer.x * 0.14 + Math.sin(t * 0.45) * 0.04;
    const targetRotX = -pointer.y * 0.08 + Math.cos(t * 0.35) * 0.02;

    rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetRotY, 0.07);
    rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetRotX, 0.07);

    const nextS = THREE.MathUtils.lerp(rigRef.current.scale.x, autoScale, 0.09);
    rigRef.current.scale.set(nextS, nextS, nextS);
    rigRef.current.position.x = THREE.MathUtils.lerp(rigRef.current.position.x, targetX, 0.09);
    rigRef.current.position.y = THREE.MathUtils.lerp(rigRef.current.position.y, targetY, 0.09);
  });

  const stepKey = `hero_${problemId}_${frame.stepIndex}`;
  const floorY = Math.min(-2.4, layout.bounds.minY - 0.65);

  return (
    <>
      <ambientLight intensity={isDark ? 0.95 : 1.38} />
      <directionalLight position={[5, 9, 11]} intensity={isDark ? 1.3 : 1.15} color="#FFFFFF" />
      <directionalLight
        position={[-7, 5, 8]}
        intensity={isDark ? 0.6 : 0.45}
        color={isDark ? '#2DD4BF' : '#0D9488'}
      />
      <pointLight
        position={[0, 1.5, 7]}
        intensity={isDark ? 0.5 : 0.3}
        color={isDark ? '#8B8CF6' : '#4F46E5'}
      />

      <group ref={rigRef}>
        <gridHelper
          args={[36, 36, isDark ? '#1E293B' : '#CBD5E1', isDark ? '#0B1018' : '#E2E8F0']}
          position={[centerX, floorY, 0]}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[centerX, floorY + 0.01, 0]}>
          <ringGeometry args={[3.4, 3.55, 64]} />
          <meshBasicMaterial
            color={isDark ? '#2DD4BF' : '#0D9488'}
            transparent
            opacity={isDark ? 0.25 : 0.3}
          />
        </mesh>

        {layout.buckets.length === 0 && (
          <SlabHeader3D
            title={frame.primaryTableName}
            position={layout.primaryHeaderPos}
            columns={layout.primaryColumns}
            colWidths={layout.primaryColWidths}
            totalWidth={layout.primaryTotalWidth}
            tableHeight={layout.primaryTableHeight}
            rowCount={layout.primaryRows.length}
            colRoles={layout.primaryColRoles}
            theme={theme}
            highlightedColumns={frame.highlightedColumns}
            sortArrows={layout.sortArrows}
            stageMode={frame.stageMode}
            schemaSpecs={frame.schemaSpecs}
          />
        )}

        {layout.secondaryHeaderPos &&
          layout.secondaryColumns &&
          layout.secondaryColWidths &&
          layout.secondaryTotalWidth !== undefined && (
            <SlabHeader3D
              title={frame.secondaryTableName}
              position={layout.secondaryHeaderPos}
              columns={layout.secondaryColumns}
              colWidths={layout.secondaryColWidths}
              totalWidth={layout.secondaryTotalWidth}
              tableHeight={layout.secondaryTableHeight ?? 2}
              rowCount={layout.secondaryRows.length}
              theme={theme}
            />
          )}

        {layout.primaryRows.map((target) => {
          const originId = target.row.originIds[0];
          const spawnPosition =
            prevPosLookup.get(target.id) ??
            (originId ? prevPosLookup.get(originId) : undefined) ??
            (frame.step.action === 'loadTable'
              ? [target.position[0], floorY + 0.4, target.position[2]]
              : undefined);
          return (
            <SqlRow3D
              key={target.id}
              target={target}
              action={frame.step.action}
              theme={theme}
              spawnPosition={spawnPosition}
            />
          );
        })}

        {layout.secondaryRows.map((target) => (
          <SqlRow3D
            key={`sec_${target.id}`}
            target={target}
            action={frame.step.action}
            theme={theme}
            spawnPosition={[target.position[0] + 2.2, target.position[1], target.position[2]]}
          />
        ))}

        <SceneEffects layout={layout} frame={frame} stepKey={stepKey} theme={theme} />
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI * 0.25}
        maxPolarAngle={Math.PI * 0.72}
        minAzimuthAngle={-Math.PI * 0.25}
        maxAzimuthAngle={Math.PI * 0.25}
      />
    </>
  );
}

export function LandingHero3D({ problemId, frame, prevFrame, theme }: LandingHero3DProps) {
  return (
    <div className="relative h-full w-full select-none">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.35, 9.6], fov: 40, near: 0.1, far: 120 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: theme === 'dark' ? 1.08 : 1.0,
        }}
      >
        <ShowcaseStage problemId={problemId} frame={frame} prevFrame={prevFrame} theme={theme} />
      </Canvas>
    </div>
  );
}
