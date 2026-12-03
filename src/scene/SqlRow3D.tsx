import { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import monoFontUrl from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff?url';
import { formatCellText, type RowVisualTarget } from './layoutEngine';
import { prefersReducedMotion } from '../utils/motion';
import { sampleTimerRef } from '../utils/threeTimer';
import type { StepAction } from '../types/problem';
import type { ThemeMode } from '../store/useTheatreStore';

gsap.registerPlugin(useGSAP);

interface SqlRow3DProps {
  target: RowVisualTarget;
  action: StepAction;
  theme: ThemeMode;
  spawnPosition?: [number, number, number];
}

const ROW_HEIGHT = 0.5;
const ROW_DEPTH = 0.16;

function resolveAccentForTheme(hexDark: string, isDark: boolean): string {
  if (isDark) return hexDark;
  switch (hexDark.toUpperCase()) {
    case '#2DD4BF':
      return '#0D9488';
    case '#8B8CF6':
      return '#4F46E5';
    case '#67E8F9':
      return '#0284C7';
    case '#F5C26B':
      return '#D97706';
    case '#B4647A':
      return '#E11D48';
    case '#8B93A1':
      return '#475569';
    default:
      return '#0D9488';
  }
}

export function SqlRow3D({ target, action, theme, spawnPosition }: SqlRow3DProps) {
  const outerRef = useRef<THREE.Group | null>(null);
  const floatRef = useRef<THREE.Group | null>(null);
  const matRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const prevPosRef = useRef<[number, number, number]>(spawnPosition ?? target.position);
  const [aggProgress, setAggProgress] = useState(action === 'aggregate' ? 0 : 1);
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef<THREE.Timer | null>(null);

  const reduced = prefersReducedMotion();
  const dur = reduced ? 0.05 : 0.7;
  const isDark = theme === 'dark';

  useFrame(() => {
    if (!floatRef.current) return;
    const targetZ = hovered && target.row.status !== 'filtered' ? 0.16 : 0;
    floatRef.current.position.z = THREE.MathUtils.lerp(floatRef.current.position.z, targetZ, 0.16);
    if (reduced || target.row.status === 'filtered') {
      floatRef.current.position.y = 0;
      return;
    }
    const t = sampleTimerRef(timerRef);
    floatRef.current.position.y = Math.sin(t * 1.35 + target.rowIndex * 0.55) * 0.015;
  });

  useGSAP(
    () => {
      const grp = outerRef.current;
      if (!grp) return;

      const [tx, ty, tz] = target.position;
      const [sx, sy, sz] = target.scale;
      const prevY = prevPosRef.current[1];

      const staggerDelay = reduced
        ? 0
        : action === 'filterRows' || action === 'filterGroups'
          ? target.rowIndex * 0.075
          : action === 'loadTable' || action === 'loadSecondTable'
            ? target.rowIndex * 0.055
            : action === 'bucketRows'
              ? target.rowIndex * 0.055
              : action === 'sort'
                ? target.rowIndex * 0.04
                : 0;

      if (action === 'sort' && Math.abs(prevY - ty) > 0.15 && !reduced) {
        const arcZ = target.rowIndex % 2 === 0 ? 0.58 : -0.46;
        const tl = gsap.timeline({ delay: staggerDelay });
        tl.to(grp.position, {
          x: tx,
          y: ty,
          z: tz + arcZ,
          duration: dur * 0.5,
          ease: 'power2.inOut',
        }).to(grp.position, {
          z: tz,
          duration: dur * 0.5,
          ease: 'power2.out',
        });
      } else if (action === 'bucketRows' && !reduced) {
        const tl = gsap.timeline({ delay: staggerDelay });
        tl.to(grp.position, {
          x: (grp.position.x + tx) * 0.5,
          y: Math.max(grp.position.y, ty) + 0.42,
          z: (grp.position.z + tz) * 0.5,
          duration: dur * 0.45,
          ease: 'power2.out',
        }).to(grp.position, {
          x: tx,
          y: ty,
          z: tz,
          duration: dur * 0.55,
          ease: 'power3.out',
        });
      } else {
        gsap.to(grp.position, {
          x: tx,
          y: ty,
          z: tz,
          delay: staggerDelay,
          duration: dur,
          ease: 'power3.out',
        });
      }

      gsap.to(grp.scale, {
        x: sx,
        y: sy,
        z: sz,
        delay: staggerDelay,
        duration: dur,
        ease: 'power3.out',
      });

      if (matRef.current) {
        gsap.to(matRef.current, {
          opacity: target.opacity >= 0.9 ? 0.98 : Math.max(isDark ? 0.36 : 0.68, target.opacity),
          delay: staggerDelay,
          duration: dur * 0.75,
          ease: 'power2.out',
        });
      }

      if (action === 'aggregate' && !reduced) {
        const counter = { p: 0 };
        gsap.to(counter, {
          p: 1,
          duration: 0.85,
          ease: 'power2.out',
          onUpdate: () => setAggProgress(counter.p),
        });
      } else {
        setAggProgress(1);
      }

      prevPosRef.current = target.position;
    },
    {
      dependencies: [
        target.position[0],
        target.position[1],
        target.position[2],
        target.opacity,
        action,
      ],
    }
  );

  const initPos = spawnPosition ?? target.position;
  const {
    row,
    colWidths,
    totalWidth,
    highlightedColIndices,
    numericRanges,
    accentColor,
    showAddress,
  } = target;
  const isFiltered = row.status === 'filtered';
  const themedAccent = resolveAccentForTheme(accentColor, isDark);

  const bodyColor = isDark
    ? isFiltered
      ? '#1A0D13'
      : hovered
        ? '#121F38'
        : target.rowIndex % 2 === 0
          ? '#0C1424'
          : '#080E1A'
    : isFiltered
      ? '#FFE4E6'
      : hovered
        ? '#ECFEFF'
        : target.rowIndex % 2 === 0
          ? '#FFFFFF'
          : '#F1F5F9';

  const emissiveColor = isDark
    ? isFiltered
      ? '#B4647A'
      : hovered
        ? '#2DD4BF'
        : themedAccent
    : bodyColor;

  const emissiveIntensity = isDark
    ? isFiltered
      ? 0.08
      : hovered
        ? 0.28
        : 0.12
    : isFiltered
      ? 0.42
      : hovered
        ? 0.55
        : 0.48;

  const rimColor = isDark
    ? hovered
      ? '#2DD4BF'
      : isFiltered
        ? '#C97A8E'
        : '#283548'
    : hovered
      ? '#0D9488'
      : isFiltered
        ? '#E11D48'
        : '#64748B';

  const effectiveOpacity =
    target.opacity >= 0.9 ? 0.98 : Math.max(isDark ? 0.36 : 0.68, target.opacity);

  const cellOffsets = colWidths.reduce<{ cx: number; width: number; nextX: number }[]>(
    (acc, w, idx) => {
      const startX = idx === 0 ? -totalWidth / 2 : acc[idx - 1].nextX;
      acc.push({ cx: startX + w / 2, width: w, nextX: startX + w });
      return acc;
    },
    []
  );

  return (
    <group
      ref={outerRef}
      position={initPos}
      scale={target.scale}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <group ref={floatRef}>
        <RoundedBox args={[totalWidth, ROW_HEIGHT, ROW_DEPTH]} radius={0.04} smoothness={3}>
          <meshStandardMaterial
            ref={matRef}
            color={bodyColor}
            emissive={emissiveColor}
            emissiveIntensity={emissiveIntensity}
            roughness={isDark ? 0.34 : 0.55}
            metalness={isDark ? 0.32 : 0.06}
            transparent={effectiveOpacity < 0.95}
            depthWrite={effectiveOpacity >= 0.85}
            opacity={effectiveOpacity}
          />
        </RoundedBox>

        <lineSegments renderOrder={1}>
          <edgesGeometry args={[new THREE.BoxGeometry(totalWidth, ROW_HEIGHT, ROW_DEPTH)]} />
          <lineBasicMaterial
            color={rimColor}
            transparent
            opacity={isFiltered ? 0.55 : hovered ? 0.98 : isDark ? 0.82 : 0.92}
          />
        </lineSegments>

        {/* Left status accent bar */}
        <mesh position={[-totalWidth / 2 + 0.045, 0, ROW_DEPTH / 2 + 0.008]} renderOrder={2}>
          <boxGeometry args={[0.05, ROW_HEIGHT * 0.7, 0.022]} />
          <meshStandardMaterial
            color={hovered ? (isDark ? '#2DD4BF' : '#0D9488') : themedAccent}
            emissive={hovered ? (isDark ? '#2DD4BF' : '#0D9488') : themedAccent}
            emissiveIntensity={
              isDark ? (isFiltered ? 0.25 : hovered ? 1.0 : 0.72) : hovered ? 0.4 : 0.22
            }
            transparent={effectiveOpacity < 0.95}
            opacity={effectiveOpacity}
          />
        </mesh>

        {/* Simulated memory address or hover inspector tag */}
        {(showAddress || hovered) && (
          <Text
            font={monoFontUrl}
            position={[-totalWidth / 2 - 0.24, 0, ROW_DEPTH / 2 + 0.015]}
            fontSize={0.135}
            color={hovered ? (isDark ? '#2DD4BF' : '#0F766E') : isDark ? '#94A3B8' : '#475569'}
            anchorX="right"
            anchorY="middle"
            fillOpacity={hovered ? 1 : effectiveOpacity}
            renderOrder={3}
          >
            {hovered ? `#${target.rowIndex + 1} · ${row.address}` : row.address}
          </Text>
        )}

        {/* Duplicate count badge for DISTINCT */}
        {row.duplicateCount && row.duplicateCount > 1 && (
          <group position={[totalWidth / 2 + 0.38, 0, ROW_DEPTH / 2 + 0.02]}>
            <RoundedBox args={[0.46, 0.28, 0.05]} radius={0.04} smoothness={2}>
              <meshStandardMaterial
                color={isDark ? '#1A1508' : '#FEF3C7'}
                emissive={isDark ? '#F5C26B' : '#000000'}
                emissiveIntensity={isDark ? 0.4 : 0}
              />
            </RoundedBox>
            <Text
              font={monoFontUrl}
              position={[0, 0, 0.035]}
              fontSize={0.14}
              color={isDark ? '#F5C26B' : '#B45309'}
              anchorX="center"
              anchorY="middle"
              renderOrder={3}
            >
              x{row.duplicateCount}
            </Text>
          </group>
        )}

        {/* Cells with proportional metric bars */}
        {cellOffsets.map(({ cx, width }, cIdx) => {
          const rawVal = row.cells[cIdx] ?? null;
          const isNullCell = rawVal === null || Boolean(row.nullMask?.[cIdx]);
          const isChanged = Boolean(row.changedCells?.[cIdx]);
          const isColHighlighted = highlightedColIndices.includes(cIdx);
          const range = numericRanges[cIdx];

          let displayVal = rawVal;
          if (
            action === 'aggregate' &&
            isChanged &&
            typeof rawVal === 'number' &&
            aggProgress < 1
          ) {
            displayVal = Math.round(rawVal * aggProgress);
          }

          let barRatio: number | null = null;
          if (range && typeof rawVal === 'number' && !isFiltered) {
            const span = range.max - range.min;
            barRatio = span > 0 ? 0.18 + 0.82 * ((rawVal - range.min) / span) : 0.7;
          }

          const textColor = isDark
            ? isFiltered
              ? '#E1899E'
              : isNullCell
                ? '#94A3B8'
                : isChanged
                  ? '#F5C26B'
                  : isColHighlighted
                    ? '#2DD4BF'
                    : typeof rawVal === 'number'
                      ? '#67E8F9'
                      : '#F1F5F9'
            : isFiltered
              ? '#BE123C'
              : isNullCell
                ? '#64748B'
                : isChanged
                  ? '#B45309'
                  : isColHighlighted
                    ? '#0F766E'
                    : typeof rawVal === 'number'
                      ? '#0369A1'
                      : '#0F172A';

          const cellOpacity = isFiltered
            ? isDark
              ? 0.55
              : 0.8
            : isNullCell
              ? isDark
                ? 0.65
                : 0.78
              : 1;

          const maxBarW = Math.max(0.25, width - 0.26);
          const barW = barRatio !== null ? maxBarW * barRatio : 0;

          return (
            <group key={cIdx}>
              {cIdx > 0 && (
                <mesh position={[cx - width / 2, 0, ROW_DEPTH / 2 + 0.005]} renderOrder={2}>
                  <planeGeometry args={[0.014, ROW_HEIGHT * 0.68]} />
                  <meshBasicMaterial
                    color={isDark ? '#1E293B' : '#CBD5E1'}
                    transparent
                    opacity={0.9 * effectiveOpacity}
                  />
                </mesh>
              )}

              {(isChanged || isColHighlighted) && !isFiltered && (
                <mesh position={[cx, 0, ROW_DEPTH / 2 + 0.003]} renderOrder={2}>
                  <planeGeometry args={[width - 0.1, ROW_HEIGHT - 0.1]} />
                  <meshBasicMaterial
                    color={
                      isChanged ? (isDark ? '#F5C26B' : '#FEF3C7') : isDark ? '#2DD4BF' : '#CCFBF1'
                    }
                    transparent
                    opacity={isDark ? 0.12 : 0.78}
                  />
                </mesh>
              )}

              {/* Proportional metric bar along bottom of numeric cell */}
              {barRatio !== null && (
                <group position={[cx, -ROW_HEIGHT / 2 + 0.06, ROW_DEPTH / 2 + 0.012]}>
                  <mesh renderOrder={2}>
                    <planeGeometry args={[maxBarW, 0.032]} />
                    <meshBasicMaterial
                      color={isDark ? '#1E293B' : '#E2E8F0'}
                      transparent
                      opacity={0.7}
                    />
                  </mesh>
                  <mesh position={[-(maxBarW - barW) / 2, 0, 0.002]} renderOrder={2}>
                    <planeGeometry args={[barW, 0.032]} />
                    <meshBasicMaterial
                      color={
                        isChanged
                          ? isDark
                            ? '#F5C26B'
                            : '#D97706'
                          : isDark
                            ? '#2DD4BF'
                            : '#0F766E'
                      }
                      transparent
                      opacity={0.85}
                    />
                  </mesh>
                </group>
              )}

              <Text
                font={monoFontUrl}
                position={[cx, barRatio !== null ? 0.025 : 0, ROW_DEPTH / 2 + 0.018]}
                fontSize={0.16}
                maxWidth={width - 0.16}
                color={textColor}
                anchorX="center"
                anchorY="middle"
                fillOpacity={cellOpacity}
                renderOrder={3}
              >
                {formatCellText(displayVal)}
              </Text>
            </group>
          );
        })}
      </group>
    </group>
  );
}
