import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { StepTraceFrame } from '../types/problem';
import { computeSceneLayout, type SceneBounds } from './layoutEngine';
import { SqlRow3D } from './SqlRow3D';
import { SlabHeader3D } from './SlabHeader3D';
import { SceneEffects } from './SceneEffects';
import { type ThemeMode, useTheatreStore } from '../store/useTheatreStore';
import { prefersReducedMotion } from '../utils/motion';

gsap.registerPlugin(useGSAP);

interface SceneContentProps {
  problemId: number;
  frame: StepTraceFrame;
  prevFrame?: StepTraceFrame;
  theme: ThemeMode;
}

function CameraController({
  bounds,
  stepKey,
  isResultStep,
}: {
  bounds: SceneBounds;
  stepKey: string;
  isResultStep: boolean;
}) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const cameraMode = useTheatreStore((s) => s.cameraMode);
  const cameraResetSeq = useTheatreStore((s) => s.cameraResetSeq);
  const panX = useTheatreStore((s) => s.panX);
  const showInternals = useTheatreStore((s) => s.showInternals);
  const presenterMode = useTheatreStore((s) => s.presenterMode);
  const setCameraMode = useTheatreStore((s) => s.setCameraMode);
  const reduced = prefersReducedMotion();
  const prevAppliedPanRef = useRef(0);

  const internalsVisible = showInternals && !presenterMode;
  const maxPanRange = Math.max(3.5, (bounds.maxX - bounds.minX) * 0.52);

  useGSAP(
    () => {
      if (cameraMode !== 'auto') return;

      const aspect = Math.max(0.5, size.width / Math.max(1, size.height));
      const fovDeg = (camera as THREE.PerspectiveCamera).fov ?? 42;
      const fovRad = (fovDeg * Math.PI) / 180;
      const tanHalfFov = Math.tan(fovRad / 2);

      const contentW = Math.max(3.5, bounds.maxX - bounds.minX);
      const contentH = Math.max(2.5, bounds.maxY - bounds.minY);
      const centerX = (bounds.minX + bounds.maxX) / 2;
      const centerY = (bounds.minY + bounds.maxY) / 2;
      const centerZ = (bounds.minZ + bounds.maxZ) / 2;

      const leftMargin = 0.05;
      const rightMargin =
        internalsVisible && size.width > 520
          ? Math.min(0.36, 256 / Math.max(420, size.width))
          : 0.05;
      const topMargin = 0.06;
      const bottomMargin = isResultStep ? 0.3 : 0.06;

      const safeWidthFrac = Math.max(0.45, 1 - leftMargin - rightMargin);
      const safeHeightFrac = Math.max(0.45, 1 - topMargin - bottomMargin);

      const distY = contentH / (2 * tanHalfFov * safeHeightFrac);
      const distX = contentW / (2 * tanHalfFov * aspect * safeWidthFrac);
      const dist = Math.max(7.2, distX, distY) + Math.max(0, bounds.maxZ);

      const visibleWorldW = 2 * dist * tanHalfFov * aspect;
      const visibleWorldH = 2 * dist * tanHalfFov;
      const desiredOffset = panX * maxPanRange;
      prevAppliedPanRef.current = desiredOffset;
      const targetX = centerX + ((rightMargin - leftMargin) / 2) * visibleWorldW + desiredOffset;
      const targetY = centerY - ((bottomMargin - topMargin) / 2) * visibleWorldH;

      const dur = reduced ? 0.05 : 0.72;
      gsap.to(camera.position, {
        x: targetX,
        y: targetY + 0.55,
        z: centerZ + dist,
        duration: dur,
        ease: 'power2.out',
      });
      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: targetX,
          y: targetY,
          z: centerZ,
          duration: dur,
          ease: 'power2.out',
          onUpdate: () => controlsRef.current?.update(),
        });
      }
    },
    {
      dependencies: [
        stepKey,
        cameraMode,
        cameraResetSeq,
        size.width,
        size.height,
        internalsVisible,
        isResultStep,
      ],
    }
  );

  useGSAP(
    () => {
      const desiredOffset = panX * maxPanRange;
      const delta = desiredOffset - prevAppliedPanRef.current;
      if (Math.abs(delta) < 1e-4) return;
      prevAppliedPanRef.current = desiredOffset;
      const panDur = reduced ? 0.03 : 0.22;
      gsap.to(camera.position, {
        x: camera.position.x + delta,
        duration: panDur,
        ease: 'power2.out',
      });
      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: controlsRef.current.target.x + delta,
          duration: panDur,
          ease: 'power2.out',
          onUpdate: () => controlsRef.current?.update(),
        });
      }
    },
    { dependencies: [panX, maxPanRange] }
  );

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan
      minDistance={2.5}
      maxDistance={45}
      minPolarAngle={Math.PI * 0.12}
      maxPolarAngle={Math.PI * 0.82}
      onStart={() => {
        if (cameraMode !== 'free') setCameraMode('free');
      }}
    />
  );
}

function SceneContent({ problemId, frame, prevFrame, theme }: SceneContentProps) {
  const layout = useMemo(() => computeSceneLayout(frame), [frame]);
  const prevLayout = useMemo(() => (prevFrame ? computeSceneLayout(prevFrame) : null), [prevFrame]);

  const prevPosLookup = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    if (!prevLayout) return map;
    for (const r of prevLayout.primaryRows) map.set(r.id, r.position);
    for (const r of prevLayout.secondaryRows) map.set(r.id, r.position);
    return map;
  }, [prevLayout]);

  const stepKey = `${problemId}:${frame.stepIndex}`;
  const floorY = Math.min(-2.6, layout.bounds.minY - 0.65);
  const isDark = theme === 'dark';

  return (
    <>
      <color attach="background" args={[isDark ? '#000000' : '#F8FAFC']} />

      <ambientLight intensity={isDark ? 0.9 : 1.35} />
      <directionalLight position={[5, 9, 11]} intensity={isDark ? 1.25 : 1.15} color="#FFFFFF" />
      <directionalLight
        position={[-7, 5, 8]}
        intensity={isDark ? 0.55 : 0.45}
        color={isDark ? '#2DD4BF' : '#0D9488'}
      />
      <pointLight
        position={[0, 1, 7]}
        intensity={isDark ? 0.45 : 0.3}
        color={isDark ? '#8B8CF6' : '#4F46E5'}
      />

      {/* Subtle architectural floor grid & stage halo */}
      <gridHelper
        args={[48, 48, isDark ? '#1E293B' : '#CBD5E1', isDark ? '#0B1018' : '#E2E8F0']}
        position={[0, floorY, 0]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floorY + 0.01, 0]}>
        <ringGeometry args={[3.8, 3.9, 64]} />
        <meshBasicMaterial
          color={isDark ? '#2DD4BF' : '#0F766E'}
          transparent
          opacity={isDark ? 0.2 : 0.25}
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
          (frame.stageMode === 'insert-stage'
            ? [target.position[0] + 2.4, target.position[1] + 0.45, 0.8]
            : frame.step.action === 'loadTable' || frame.stageMode === 'create-seed'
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
          spawnPosition={[target.position[0] + 2.5, target.position[1], target.position[2]]}
        />
      ))}

      <SceneEffects layout={layout} frame={frame} stepKey={stepKey} theme={theme} />

      <CameraController
        bounds={layout.bounds}
        stepKey={stepKey}
        isResultStep={frame.step.action === 'returnResult'}
      />

      {isDark && (
        <EffectComposer>
          <Bloom intensity={0.22} luminanceThreshold={0.82} luminanceSmoothing={0.35} mipmapBlur />
        </EffectComposer>
      )}
    </>
  );
}

interface SqlTheatreCanvasProps {
  problemId: number;
  frame: StepTraceFrame;
  prevFrame?: StepTraceFrame;
  theme: ThemeMode;
  onCanvasClickNext: () => void;
}

export function SqlTheatreCanvas({
  problemId,
  frame,
  prevFrame,
  theme,
  onCanvasClickNext,
}: SqlTheatreCanvasProps) {
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const panX = useTheatreStore((s) => s.panX);
  const setPanX = useTheatreStore((s) => s.setPanX);
  const recenterCamera = useTheatreStore((s) => s.recenterCamera);

  return (
    <div
      className="relative h-full w-full bg-[var(--bg-canvas)] select-none"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        pointerDownRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (e.button !== 0 || !pointerDownRef.current) return;
        const dx = e.clientX - pointerDownRef.current.x;
        const dy = e.clientY - pointerDownRef.current.y;
        pointerDownRef.current = null;
        if (Math.hypot(dx, dy) < 5) {
          onCanvasClickNext();
        }
      }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.8, 11], fov: 42, near: 0.1, far: 160 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: theme === 'dark' ? 1.05 : 1.0,
        }}
      >
        <SceneContent problemId={problemId} frame={frame} prevFrame={prevFrame} theme={theme} />
      </Canvas>

      {/* Horizontal Left <-> Right 3D Table Scrollbar */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: 'var(--bg-overlay)' }}
        className="pointer-events-auto absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] backdrop-blur-md shadow-md"
      >
        <button
          type="button"
          onClick={() => setPanX(panX - 0.25)}
          title="Scroll 3D table left"
          aria-label="Scroll 3D table left"
          className="p-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--accent-teal)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <span className="text-[10px] font-mono-code text-[var(--text-secondary)] select-none hidden sm:inline">
          L
        </span>
        <input
          type="range"
          min={-1}
          max={1}
          step={0.02}
          value={panX}
          onChange={(e) => setPanX(parseFloat(e.target.value))}
          aria-label="Horizontal 3D table scroll"
          title="Drag left or right to pan across wide 3D tables"
          className="w-28 sm:w-40 h-1.5 rounded-lg cursor-pointer accent-[var(--accent-teal)]"
        />
        <span className="text-[10px] font-mono-code text-[var(--text-secondary)] select-none hidden sm:inline">
          R
        </span>

        <button
          type="button"
          onClick={() => setPanX(panX + 0.25)}
          title="Scroll 3D table right"
          aria-label="Scroll 3D table right"
          className="p-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--accent-teal)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        {Math.abs(panX) > 0.02 && (
          <button
            type="button"
            onClick={recenterCamera}
            title="Re-center 3D table"
            aria-label="Re-center 3D table"
            className="ml-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-[var(--border-subtle)] hover:border-[var(--accent-teal)] text-[10px] font-medium text-[var(--accent-teal)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Center</span>
          </button>
        )}
      </div>
    </div>
  );
}
