import { useRef } from 'react';
import * as THREE from 'three';
import { Line, RoundedBox, Text } from '@react-three/drei';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import monoFontUrl from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff?url';
import type { ThemeMode } from '../store/useTheatreStore';
import type { StepTraceFrame } from '../types/problem';
import { prefersReducedMotion } from '../utils/motion';
import type { ColumnRole } from './layoutEngine';

gsap.registerPlugin(useGSAP);

interface SlabHeader3DProps {
  title?: string;
  position: [number, number, number];
  columns: string[];
  colWidths: number[];
  totalWidth: number;
  tableHeight: number;
  rowCount: number;
  colRoles?: ColumnRole[];
  theme: ThemeMode;
  highlightedColumns?: string[];
  sortArrows?: { x: number; y: number; direction: 'ASC' | 'DESC' }[];
  stageMode?: StepTraceFrame['stageMode'];
  schemaSpecs?: StepTraceFrame['schemaSpecs'];
}

const ROLE_LABELS: Record<ColumnRole, string | null> = {
  key: 'KEY',
  sort: 'SORT',
  agg: 'AGG',
  normal: null,
};

function AnimatedColHeader({
  col,
  cx,
  w,
  isHigh,
  role,
  isDark,
}: {
  col: string;
  cx: number;
  w: number;
  isHigh: boolean;
  role: ColumnRole;
  isDark: boolean;
}) {
  const ref = useRef<THREE.Group | null>(null);
  const mountedRef = useRef(false);
  const reduced = prefersReducedMotion();
  const roleTag = ROLE_LABELS[role];

  useGSAP(
    () => {
      const grp = ref.current;
      if (!grp) return;
      if (!mountedRef.current) {
        mountedRef.current = true;
        if (reduced) {
          grp.position.set(cx, 0, 0.08);
          grp.scale.set(1, 1, 1);
          return;
        }
        grp.position.set(cx + 0.35, 0.28, 0.16);
        grp.scale.set(0.55, 0.55, 0.55);
        gsap.to(grp.position, { x: cx, y: 0, z: 0.08, duration: 0.55, ease: 'back.out(1.4)' });
        gsap.to(grp.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'back.out(1.4)' });
      } else {
        gsap.to(grp.position, {
          x: cx,
          y: 0,
          z: 0.08,
          duration: reduced ? 0.05 : 0.55,
          ease: 'power3.out',
        });
      }
    },
    { dependencies: [cx, reduced] }
  );

  return (
    <group ref={ref} position={[cx, 0, 0.08]}>
      <Text
        font={monoFontUrl}
        position={[0, roleTag ? 0.05 : 0, 0]}
        fontSize={0.155}
        maxWidth={w - 0.14}
        color={isHigh ? (isDark ? '#2DD4BF' : '#0F766E') : isDark ? '#E0E7FF' : '#1E1B4B'}
        anchorX="center"
        anchorY="middle"
        renderOrder={3}
      >
        {col}
      </Text>
      {roleTag && (
        <Text
          font={monoFontUrl}
          position={[0, -0.125, 0]}
          fontSize={0.095}
          color={
            role === 'sort' || role === 'agg'
              ? isDark
                ? '#F5C26B'
                : '#B45309'
              : isDark
                ? '#2DD4BF'
                : '#0F766E'
          }
          anchorX="center"
          anchorY="middle"
          renderOrder={3}
        >
          {roleTag}
        </Text>
      )}
    </group>
  );
}

function AnimatedSchemaCard({
  spec,
  cx,
  w,
  stageMode,
  isHighlighted,
  isDark,
}: {
  spec: { name: string; typeTag: string; constraint?: string };
  cx: number;
  w: number;
  stageMode?: StepTraceFrame['stageMode'];
  isHighlighted: boolean;
  isDark: boolean;
}) {
  const ref = useRef<THREE.Group | null>(null);
  const mountedRef = useRef(false);
  const reduced = prefersReducedMotion();

  useGSAP(
    () => {
      const grp = ref.current;
      if (!grp) return;
      const targetY = isHighlighted ? 0.24 : 0.18;
      const targetZ = isHighlighted ? 0.13 : 0.07;
      const targetScale = isHighlighted ? 1.04 : 1;

      if (!mountedRef.current) {
        mountedRef.current = true;
        if (reduced) {
          grp.position.set(cx, targetY, targetZ);
          grp.scale.set(targetScale, targetScale, targetScale);
          return;
        }
        grp.position.set(cx + 0.5, 0.72, 0.25);
        grp.scale.set(0.4, 0.4, 0.4);
        gsap.to(grp.position, {
          x: cx,
          y: targetY,
          z: targetZ,
          duration: 0.62,
          ease: 'back.out(1.45)',
        });
        gsap.to(grp.scale, {
          x: targetScale,
          y: targetScale,
          z: targetScale,
          duration: 0.56,
          ease: 'back.out(1.45)',
        });
      } else {
        gsap.to(grp.position, {
          x: cx,
          y: targetY,
          z: targetZ,
          duration: reduced ? 0.05 : 0.56,
          ease: 'power3.out',
        });
        gsap.to(grp.scale, {
          x: targetScale,
          y: targetScale,
          z: targetScale,
          duration: reduced ? 0.05 : 0.42,
          ease: 'power2.out',
        });
      }
    },
    { dependencies: [cx, isHighlighted, reduced] }
  );

  return (
    <group ref={ref} position={[cx, 0.18, 0.07]}>
      <RoundedBox args={[Math.max(1.1, w - 0.16), 0.78, 0.05]} radius={0.03} smoothness={2}>
        <meshStandardMaterial
          color={isDark ? (isHighlighted ? '#102438' : '#0B1726') : '#FFFFFF'}
          emissive={
            isDark
              ? isHighlighted
                ? '#2DD4BF'
                : stageMode === 'create-columns'
                  ? '#2DD4BF'
                  : '#8B8CF6'
              : isHighlighted
                ? '#CCFBF1'
                : '#FFFFFF'
          }
          emissiveIntensity={isDark ? (isHighlighted ? 0.34 : 0.14) : isHighlighted ? 0.62 : 0.48}
        />
      </RoundedBox>
      <lineSegments renderOrder={1}>
        <edgesGeometry args={[new THREE.BoxGeometry(Math.max(1.1, w - 0.16), 0.78, 0.05)]} />
        <lineBasicMaterial
          color={
            isHighlighted || stageMode === 'create-columns'
              ? isDark
                ? '#2DD4BF'
                : '#0F766E'
              : isDark
                ? '#8B8CF6'
                : '#4F46E5'
          }
          transparent
          opacity={isHighlighted ? 0.98 : 0.75}
        />
      </lineSegments>
      <Text
        font={monoFontUrl}
        position={[0, 0.15, 0.035]}
        fontSize={0.12}
        maxWidth={w - 0.24}
        color={isDark ? '#67E8F9' : '#0369A1'}
        anchorX="center"
        anchorY="middle"
        renderOrder={3}
      >
        {spec.typeTag}
      </Text>
      <Text
        font={monoFontUrl}
        position={[0, -0.14, 0.035]}
        fontSize={0.1}
        maxWidth={w - 0.24}
        color={spec.constraint ? (isDark ? '#F5C26B' : '#B45309') : isDark ? '#94A3B8' : '#64748B'}
        anchorX="center"
        anchorY="middle"
        renderOrder={3}
      >
        {spec.constraint ?? 'NULLABLE'}
      </Text>
    </group>
  );
}

export function SlabHeader3D({
  title,
  position,
  columns,
  colWidths,
  totalWidth,
  tableHeight,
  rowCount,
  colRoles = [],
  theme,
  highlightedColumns = [],
  sortArrows = [],
  stageMode,
  schemaSpecs,
}: SlabHeader3DProps) {
  const headerGroupRef = useRef<THREE.Group | null>(null);
  const slabBoxRef = useRef<THREE.Group | null>(null);
  const prevWidthRef = useRef(totalWidth);
  const mountedRef = useRef(false);
  const reduced = prefersReducedMotion();

  const isDark = theme === 'dark';
  const highlightedSet = new Set(highlightedColumns.map((c) => c.toLowerCase()));
  const colPositions = colWidths.reduce<{ cx: number; startX: number; nextX: number }[]>(
    (acc, w, idx) => {
      const startX = idx === 0 ? -totalWidth / 2 : acc[idx - 1].nextX;
      acc.push({ cx: startX + w / 2, startX, nextX: startX + w });
      return acc;
    },
    []
  );

  useGSAP(
    () => {
      const grp = headerGroupRef.current;
      if (!grp) return;
      if (!mountedRef.current) {
        mountedRef.current = true;
        grp.position.set(position[0], position[1], position[2]);
      } else {
        gsap.to(grp.position, {
          x: position[0],
          y: position[1],
          z: position[2],
          duration: reduced ? 0.05 : 0.65,
          ease: 'power3.out',
        });
      }
    },
    { dependencies: [position[0], position[1], position[2], reduced] }
  );

  useGSAP(
    () => {
      const box = slabBoxRef.current;
      if (!box) return;
      const prevW = prevWidthRef.current;
      prevWidthRef.current = totalWidth;
      if (!reduced && prevW > 0 && totalWidth > 0 && Math.abs(prevW - totalWidth) > 0.05) {
        const startRatio = Math.max(0.2, Math.min(2.0, prevW / totalWidth));
        gsap.fromTo(box.scale, { x: startRatio }, { x: 1, duration: 0.56, ease: 'power3.out' });
      }
    },
    { dependencies: [totalWidth, reduced] }
  );

  const railColor = isDark ? '#1E293B' : '#CBD5E1';

  return (
    <group>
      <group ref={headerGroupRef} position={position}>
        {/* Table Title & Live Dimensions Crown */}
        {title && (
          <group position={[0, 0.44, 0.06]}>
            <Text
              font={monoFontUrl}
              position={[-totalWidth / 2, 0, 0]}
              fontSize={0.185}
              color={isDark ? '#A5B4FC' : '#4338CA'}
              anchorX="left"
              anchorY="middle"
              renderOrder={3}
            >
              {title}
            </Text>
            <Text
              font={monoFontUrl}
              position={[totalWidth / 2, 0, 0]}
              fontSize={0.135}
              color={isDark ? '#94A3B8' : '#475569'}
              anchorX="right"
              anchorY="middle"
              renderOrder={3}
            >
              {`${rowCount} rows · ${columns.length} cols`}
            </Text>
          </group>
        )}

        <group ref={slabBoxRef}>
          {/* Header Slab */}
          <RoundedBox args={[totalWidth, 0.42, 0.14]} radius={0.035} smoothness={2}>
            <meshStandardMaterial
              color={isDark ? '#0B1020' : '#E0E7FF'}
              emissive={isDark ? '#8B8CF6' : '#E0E7FF'}
              emissiveIntensity={isDark ? 0.22 : 0.48}
              roughness={isDark ? 0.36 : 0.48}
              metalness={isDark ? 0.25 : 0.04}
            />
          </RoundedBox>

          <lineSegments renderOrder={1}>
            <edgesGeometry args={[new THREE.BoxGeometry(totalWidth, 0.42, 0.14)]} />
            <lineBasicMaterial
              color={isDark ? '#8B8CF6' : '#4338CA'}
              transparent
              opacity={isDark ? 0.72 : 0.95}
            />
          </lineSegments>

          {/* Bottom accent divider */}
          <mesh position={[0, -0.2, 0.075]} renderOrder={2}>
            <planeGeometry args={[totalWidth - 0.08, 0.025]} />
            <meshBasicMaterial color={isDark ? '#8B8CF6' : '#4F46E5'} transparent opacity={0.85} />
          </mesh>
        </group>

        {/* Subtle vertical architectural chassis rails behind the table */}
        <Line
          points={[
            [-totalWidth / 2, -0.21, -0.09],
            [-totalWidth / 2, -0.21 - tableHeight, -0.09],
          ]}
          color={railColor}
          lineWidth={1}
          transparent
          opacity={0.55}
        />
        <Line
          points={[
            [totalWidth / 2, -0.21, -0.09],
            [totalWidth / 2, -0.21 - tableHeight, -0.09],
          ]}
          color={railColor}
          lineWidth={1}
          transparent
          opacity={0.55}
        />
        {colPositions.slice(1).map((pos, idx) => (
          <Line
            key={`rail_${idx}`}
            points={[
              [pos.startX, -0.21, -0.09],
              [pos.startX, -0.21 - tableHeight, -0.09],
            ]}
            color={railColor}
            lineWidth={1}
            transparent
            opacity={0.35}
          />
        ))}

        {/* Smoothly Animated Column Header Names & Semantic Role Badges */}
        {columns.map((col, idx) => (
          <AnimatedColHeader
            key={col}
            col={col}
            cx={colPositions[idx]?.cx ?? 0}
            w={colWidths[idx] ?? 1.5}
            isHigh={highlightedSet.has(col.toLowerCase())}
            role={colRoles[idx] ?? 'normal'}
            isDark={isDark}
          />
        ))}

        {/* Empty / Blueprint Schema Table Chassis when 0 rows are present */}
        {rowCount === 0 && (
          <group position={[0, -0.21 - tableHeight / 2, -0.02]}>
            <RoundedBox args={[totalWidth, tableHeight - 0.08, 0.1]} radius={0.04} smoothness={2}>
              <meshStandardMaterial
                color={
                  stageMode === 'truncate-empty'
                    ? isDark
                      ? '#12101A'
                      : '#FEF2F2'
                    : isDark
                      ? '#07101C'
                      : '#EEF2FF'
                }
                emissive={
                  isDark
                    ? stageMode === 'create-columns'
                      ? '#2DD4BF'
                      : stageMode === 'truncate-empty'
                        ? '#F5C26B'
                        : '#8B8CF6'
                    : stageMode === 'truncate-empty'
                      ? '#FEF2F2'
                      : '#EEF2FF'
                }
                emissiveIntensity={isDark ? 0.14 : 0.45}
                transparent
                opacity={isDark ? 0.42 : 0.78}
                depthWrite={false}
              />
            </RoundedBox>
            <lineSegments renderOrder={1}>
              <edgesGeometry args={[new THREE.BoxGeometry(totalWidth, tableHeight - 0.08, 0.1)]} />
              <lineBasicMaterial
                color={
                  stageMode === 'create-columns'
                    ? isDark
                      ? '#2DD4BF'
                      : '#0F766E'
                    : stageMode === 'truncate-empty'
                      ? isDark
                        ? '#F5C26B'
                        : '#D97706'
                      : isDark
                        ? '#8B8CF6'
                        : '#6366F1'
                }
                transparent
                opacity={0.78}
              />
            </lineSegments>

            {/* Per-column animated SQL type & constraint blueprint cards during CREATE TABLE */}
            {schemaSpecs &&
              schemaSpecs.length > 0 &&
              (stageMode === 'create-blueprint' || stageMode === 'create-columns') &&
              columns.map((col, idx) => {
                const w = colWidths[idx] ?? 1.5;
                const cx = colPositions[idx]?.cx ?? 0;
                const spec =
                  schemaSpecs.find((s) => s.name.toLowerCase() === col.toLowerCase()) ??
                  schemaSpecs[idx];
                if (!spec) return null;
                return (
                  <AnimatedSchemaCard
                    key={`spec_${col}`}
                    spec={spec}
                    cx={cx}
                    w={w}
                    stageMode={stageMode}
                    isHighlighted={highlightedSet.has(col.toLowerCase())}
                    isDark={isDark}
                  />
                );
              })}

            {/* Bottom architectural status badge inside empty chassis */}
            <Text
              font={monoFontUrl}
              position={[
                0,
                schemaSpecs && (stageMode === 'create-blueprint' || stageMode === 'create-columns')
                  ? -tableHeight / 2 + 0.3
                  : 0,
                0.08,
              ]}
              fontSize={0.145}
              color={
                stageMode === 'create-columns'
                  ? isDark
                    ? '#2DD4BF'
                    : '#0F766E'
                  : stageMode === 'truncate-empty'
                    ? isDark
                      ? '#F5C26B'
                      : '#B45309'
                    : isDark
                      ? '#A5B4FC'
                      : '#4338CA'
              }
              anchorX="center"
              anchorY="middle"
              renderOrder={3}
            >
              {stageMode === 'create-blueprint'
                ? columns.length === 0
                  ? 'INITIALIZING TABLE BLUEPRINT · READY FOR ATTRIBUTES'
                  : 'SCHEMA BLUEPRINT · ALLOCATING TABLE DEFINITION'
                : stageMode === 'create-columns'
                  ? `CREATING TABLE ATTRIBUTES (${columns.length} COLS · 0 ROWS)`
                  : stageMode === 'truncate-empty'
                    ? 'TABLE TRUNCATED · 0 ROWS REMAINING (SCHEMA PRESERVED)'
                    : '0 MATCHING ROWS'}
            </Text>
          </group>
        )}
      </group>

      {sortArrows.map((arrow, idx) => (
        <group key={idx} position={[arrow.x, arrow.y, 0.08]}>
          <RoundedBox args={[0.92, 0.3, 0.06]} radius={0.04} smoothness={2}>
            <meshStandardMaterial
              color={isDark ? '#12141C' : '#FEF3C7'}
              emissive={isDark ? '#F5C26B' : '#000000'}
              emissiveIntensity={isDark ? 0.35 : 0}
            />
          </RoundedBox>
          <Text
            font={monoFontUrl}
            position={[0, 0, 0.045]}
            fontSize={0.14}
            color={isDark ? '#F5C26B' : '#B45309'}
            anchorX="center"
            anchorY="middle"
            renderOrder={3}
          >
            {arrow.direction === 'ASC' ? '↑ ASC' : '↓ DESC'}
          </Text>
        </group>
      ))}
    </group>
  );
}
