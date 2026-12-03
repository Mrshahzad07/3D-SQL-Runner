import type { BucketGroup, SqlValue, StepTraceFrame, TraceRow } from '../types/problem';

export type ColumnRole = 'key' | 'sort' | 'agg' | 'normal';

export interface NumericRange {
  min: number;
  max: number;
}

export interface RowVisualTarget {
  id: string;
  row: TraceRow;
  position: [number, number, number];
  scale: [number, number, number];
  opacity: number;
  accentColor: string;
  showAddress: boolean;
  columns: string[];
  colWidths: number[];
  totalWidth: number;
  highlightedColIndices: number[];
  numericRanges: (NumericRange | null)[];
  isAggregating?: boolean;
  rowIndex: number;
}

export interface BucketVisualTarget {
  bucket: BucketGroup;
  position: [number, number, number];
  width: number;
  height: number;
  depth: number;
}

export interface CurveConnection {
  id: string;
  start: [number, number, number];
  mid: [number, number, number];
  end: [number, number, number];
  kind: 'import' | 'join-match' | 'join-miss' | 'join-preview' | 'bucket' | 'filter-trace';
  label?: string;
}

export interface SceneBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface SceneLayout {
  primaryRows: RowVisualTarget[];
  secondaryRows: RowVisualTarget[];
  primaryHeaderPos: [number, number, number];
  secondaryHeaderPos?: [number, number, number];
  primaryColumns: string[];
  primaryColWidths: number[];
  primaryTotalWidth: number;
  primaryTableHeight: number;
  primaryColRoles: ColumnRole[];
  secondaryColumns?: string[];
  secondaryColWidths?: number[];
  secondaryTotalWidth?: number;
  secondaryTableHeight?: number;
  buckets: BucketVisualTarget[];
  curves: CurveConnection[];
  showDiskPlatform: boolean;
  diskPlatformPos: [number, number, number];
  diskPlatformWidth: number;
  showScanBeam: boolean;
  scanBeamRange: { topY: number; bottomY: number; x: number; width: number };
  showLimitWindow: boolean;
  limitWindowBounds?: { x: number; y: number; width: number; height: number };
  sortArrows: { x: number; y: number; direction: 'ASC' | 'DESC' }[];
  bounds: SceneBounds;
}

export function formatCellText(val: SqlValue): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') {
    if (Number.isInteger(val) && Math.abs(val) >= 1000) {
      return val.toLocaleString();
    }
    return String(val);
  }
  const str = String(val);
  return str.length > 26 ? str.slice(0, 24) + '…' : str;
}

export function computeColumnWidths(columns: string[], rows: TraceRow[]): number[] {
  return columns.map((col, cIdx) => {
    let maxLen = col.length + 2;
    for (const r of rows) {
      const txt = formatCellText(r.cells[cIdx] ?? null);
      if (txt.length > maxLen) maxLen = txt.length;
    }
    return Math.max(1.5, Math.min(3.75, maxLen * 0.145 + 0.65));
  });
}

export function computeNumericRanges(columns: string[], rows: TraceRow[]): (NumericRange | null)[] {
  return columns.map((col, cIdx) => {
    // Skip pure ID columns from proportional bars so bars emphasize meaningful metrics
    if (/^(id|.*_id)$/i.test(col)) return null;
    const nums: number[] = [];
    for (const r of rows) {
      const v = r.cells[cIdx];
      if (typeof v === 'number' && Number.isFinite(v)) nums.push(v);
    }
    if (nums.length < 2) return null;
    return {
      min: Math.min(...nums),
      max: Math.max(...nums),
    };
  });
}

function inferColumnRoles(columns: string[], frame: StepTraceFrame): ColumnRole[] {
  const action = frame.step.action;
  const highSet = new Set((frame.highlightedColumns ?? []).map((c) => c.toLowerCase()));
  const sortSet = new Set((frame.sortSpecs ?? []).map((s) => s.column.toLowerCase()));

  return columns.map((col) => {
    const low = col.toLowerCase();
    if (sortSet.has(low)) return 'sort';
    if (action === 'aggregate' && highSet.has(low)) return 'agg';
    if ((action === 'joinMatch' || action === 'bucketRows') && highSet.has(low)) return 'key';
    if (/^(id|.*_id)$/i.test(col)) return 'key';
    return 'normal';
  });
}

const ROW_STEP_Y = 0.64;

export function computeSceneLayout(frame: StepTraceFrame): SceneLayout {
  const action = frame.step.action;
  const cols = frame.columns;
  const rows = frame.rows;
  const colWidths = computeColumnWidths(cols, rows);
  const totalWidth = cols.length === 0 ? 5.6 : colWidths.reduce((a, b) => a + b, 0);
  const numericRanges = computeNumericRanges(cols, rows);
  const primaryColRoles = inferColumnRoles(cols, frame);

  const highlightedColSet = new Set((frame.highlightedColumns ?? []).map((c) => c.toLowerCase()));
  const highlightedColIndices = cols
    .map((c, idx) => (highlightedColSet.has(c.toLowerCase()) ? idx : -1))
    .filter((idx) => idx >= 0);

  const primaryRows: RowVisualTarget[] = [];
  const secondaryRows: RowVisualTarget[] = [];
  const buckets: BucketVisualTarget[] = [];
  const curves: CurveConnection[] = [];
  const sortArrows: { x: number; y: number; direction: 'ASC' | 'DESC' }[] = [];

  const count = rows.length;
  const topY = ((Math.max(1, count) - 1) * ROW_STEP_Y) / 2 + 0.22;

  const hasSecondary = Boolean(
    frame.secondaryRows && frame.secondaryColumns && action === 'loadSecondTable'
  );
  const secCols = frame.secondaryColumns ?? [];
  const secRows = frame.secondaryRows ?? [];
  const secColWidths = hasSecondary ? computeColumnWidths(secCols, secRows) : [];
  const secTotalWidth = secColWidths.reduce((a, b) => a + b, 0);
  const secNumericRanges = hasSecondary ? computeNumericRanges(secCols, secRows) : [];

  const splitGap = 1.25;
  const combinedTotalW = hasSecondary ? totalWidth + splitGap + secTotalWidth : totalWidth;
  const primaryX = hasSecondary ? -combinedTotalW / 2 + totalWidth / 2 : 0;
  const secondaryX = hasSecondary ? combinedTotalW / 2 - secTotalWidth / 2 : 0;

  if (action === 'bucketRows' && frame.buckets && frame.buckets.length > 0) {
    const bCount = frame.buckets.length;
    const xSpacing = Math.max(totalWidth + 0.85, 4.8);
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let minZ = 0;

    frame.buckets.forEach((bucket, bIdx) => {
      const bx = (bIdx - (bCount - 1) / 2) * (xSpacing * 0.58);
      const bz = -bIdx * 1.15;
      const bWidth = totalWidth + 0.55;
      const bHeight = Math.max(1.45, bucket.rowIds.length * ROW_STEP_Y + 0.72);
      buckets.push({
        bucket,
        position: [bx, 0, bz],
        width: bWidth,
        height: bHeight,
        depth: 0.75,
      });

      minX = Math.min(minX, bx - bWidth / 2);
      maxX = Math.max(maxX, bx + bWidth / 2);
      minY = Math.min(minY, -bHeight / 2);
      maxY = Math.max(maxY, bHeight / 2 + 0.55);
      minZ = Math.min(minZ, bz - 0.5);

      bucket.rowIds.forEach((rid, idxInBucket) => {
        const row = rows.find((r) => r.id === rid);
        if (!row) return;
        const ry = ((bucket.rowIds.length - 1) * ROW_STEP_Y) / 2 - idxInBucket * ROW_STEP_Y;
        primaryRows.push({
          id: row.id,
          row,
          position: [bx, ry, bz],
          scale: [1, 1, 1],
          opacity: 1,
          accentColor: '#2DD4BF',
          showAddress: false,
          columns: cols,
          colWidths,
          totalWidth,
          highlightedColIndices,
          numericRanges,
          rowIndex: idxInBucket,
        });
      });
    });

    const hashPanelX = maxX + 1.95;
    maxX = hashPanelX + 1.35;

    // Connect Hash Table slots directly to each bucket with curved conduits
    frame.buckets.forEach((bucket, bIdx) => {
      const targetBucket = buckets[bIdx];
      const slotY = (frame.buckets!.length * 0.46) / 2 - 0.25 - bIdx * 0.42 + 0.15;
      const start: [number, number, number] = [hashPanelX - 1.25, slotY, 0.2];
      const end: [number, number, number] = [
        targetBucket.position[0] + targetBucket.width / 2,
        targetBucket.position[1],
        targetBucket.position[2],
      ];
      const mid: [number, number, number] = [
        (start[0] + end[0]) / 2,
        Math.max(start[1], end[1]) + 0.55,
        (start[2] + end[2]) / 2 + 0.4,
      ];
      curves.push({
        id: `bcurve_${bucket.key}`,
        start,
        mid,
        end,
        kind: 'bucket',
      });
    });

    return {
      primaryRows,
      secondaryRows,
      primaryHeaderPos: [0, topY + 1.1, 0],
      primaryColumns: cols,
      primaryColWidths: colWidths,
      primaryTotalWidth: totalWidth,
      primaryTableHeight: Math.max(1.5, count * ROW_STEP_Y),
      primaryColRoles,
      buckets,
      curves,
      showDiskPlatform: false,
      diskPlatformPos: [0, -2.35, 0],
      diskPlatformWidth: totalWidth + 1.4,
      showScanBeam: false,
      scanBeamRange: { topY: 1, bottomY: -1, x: 0, width: totalWidth },
      showLimitWindow: false,
      sortArrows,
      bounds: {
        minX,
        maxX,
        minY,
        maxY,
        minZ,
        maxZ: 0.7,
      },
    };
  }

  // Standard or dual-slab vertical layout
  rows.forEach((row, idx) => {
    const baseY = topY - idx * ROW_STEP_Y;
    let x = primaryX;
    let y = baseY;
    let z = 0;
    let opacity = 1;
    let accentColor = '#67E8F9';
    let scale: [number, number, number] = [1, 1, 1];

    if (action === 'intro') {
      y = baseY - 0.18;
      z = 0;
      opacity = 0.95;
      accentColor = '#8B8CF6';
      scale = [0.99, 0.99, 0.99];
    } else if (action === 'loadTable') {
      accentColor = '#2DD4BF';
    } else if (action === 'filterRows' || action === 'filterGroups') {
      if (row.status === 'filtered') {
        x = primaryX + 2.05;
        z = -1.25;
        opacity = 0.38;
        accentColor = '#B4647A';
        scale = [0.92, 0.92, 0.92];

        // Trace line connecting ejected row back to its original slot
        curves.push({
          id: `ftrace_${row.id}`,
          start: [primaryX + totalWidth / 2, baseY, 0],
          mid: [primaryX + totalWidth / 2 + 0.65, baseY + 0.15, -0.6],
          end: [x - totalWidth / 2, y, z],
          kind: 'filter-trace',
        });
      } else {
        accentColor = '#67E8F9';
      }
    } else if (action === 'aggregate') {
      accentColor = '#F5C26B';
    } else if (action === 'project') {
      if (frame.stageMode === 'insert-stage') {
        accentColor = row.status === 'kept' ? '#2DD4BF' : '#67E8F9';
        opacity = row.status === 'kept' ? 1 : 0.72;
      } else if (frame.stageMode === 'update-mutate') {
        accentColor = '#F5C26B';
      } else {
        accentColor = '#2DD4BF';
      }
    } else if (action === 'distinct') {
      accentColor = row.duplicateCount ? '#F5C26B' : '#67E8F9';
    } else if (action === 'sort') {
      accentColor = '#2DD4BF';
    } else if (action === 'limitOffset') {
      if (row.status === 'filtered') {
        opacity = 0.3;
        z = -0.95;
        accentColor = '#B4647A';
      } else {
        accentColor = '#67E8F9';
      }
    } else if (action === 'returnResult') {
      y = baseY + 0.25;
      z = 0.25;
      accentColor = '#2DD4BF';
    }

    primaryRows.push({
      id: row.id,
      row,
      position: [x, y, z],
      scale,
      opacity,
      accentColor,
      showAddress:
        action === 'loadTable' ||
        action === 'loadSecondTable' ||
        frame.stageMode === 'insert-stage' ||
        frame.stageMode === 'update-mutate',
      columns: cols,
      colWidths,
      totalWidth,
      highlightedColIndices,
      numericRanges,
      isAggregating: action === 'aggregate',
      rowIndex: idx,
    });
  });

  if (hasSecondary) {
    const secTopY = ((Math.max(1, secRows.length) - 1) * ROW_STEP_Y) / 2 + 0.22;
    secRows.forEach((row, idx) => {
      secondaryRows.push({
        id: row.id,
        row,
        position: [secondaryX, secTopY - idx * ROW_STEP_Y, 0],
        scale: [1, 1, 1],
        opacity: 1,
        accentColor: '#8B8CF6',
        showAddress: true,
        columns: secCols,
        colWidths: secColWidths,
        totalWidth: secTotalWidth,
        highlightedColIndices: [],
        numericRanges: secNumericRanges,
        rowIndex: idx,
      });
    });

    // Bridge connector showing the two tables are about to join
    const pEdgeX = primaryX + totalWidth / 2;
    const sEdgeX = secondaryX - secTotalWidth / 2;
    const bridgeY = Math.max(topY, secTopY) + 0.35;
    curves.push({
      id: 'join_preview_bridge',
      start: [pEdgeX, 0.2, 0.12],
      mid: [(pEdgeX + sEdgeX) / 2, bridgeY * 0.45, 0.45],
      end: [sEdgeX, 0.2, 0.12],
      kind: 'join-preview',
      label: 'JOIN KEY',
    });
  }

  // Disk-to-buffer import conduits during loadTable or create-seed, plus insert arcs
  const showDisk =
    action === 'intro' || action === 'loadTable' || frame.stageMode === 'create-seed';
  const emptyChassisHeight =
    count === 0
      ? frame.stageMode === 'create-blueprint' || frame.stageMode === 'create-columns'
        ? 2.05
        : 1.45
      : Math.max(0.8, count * ROW_STEP_Y + 0.25);
  const primaryHeaderY =
    action === 'intro' ? topY + 0.45 : action === 'returnResult' ? topY + 0.9 : topY + 0.65;
  const bottomRowY =
    primaryRows.length > 0
      ? Math.min(...primaryRows.map((r) => r.position[1]))
      : primaryHeaderY - 0.21 - emptyChassisHeight;
  const diskY = bottomRowY - 0.92;

  if (action === 'loadTable' || frame.stageMode === 'create-seed') {
    primaryRows.forEach((pr, idx) => {
      const slotX = primaryX - totalWidth / 2 + ((idx + 0.5) / Math.max(1, count)) * totalWidth;
      curves.push({
        id: `imp_${pr.id}`,
        start: [slotX, diskY + 0.12, 0.15],
        mid: [pr.position[0] - totalWidth / 2 + 0.2, (diskY + pr.position[1]) / 2, 0.45],
        end: [pr.position[0] - totalWidth / 2, pr.position[1], 0.08],
        kind: 'import',
      });
    });
  }

  if (frame.stageMode === 'insert-stage') {
    primaryRows
      .filter((pr) => pr.row.status === 'kept')
      .forEach((pr) => {
        curves.push({
          id: `ins_arc_${pr.id}`,
          start: [primaryX + totalWidth / 2 + 1.65, pr.position[1] + 0.38, 0.45],
          mid: [primaryX + totalWidth / 2 + 0.85, pr.position[1] + 0.48, 0.55],
          end: [primaryX + totalWidth / 2, pr.position[1], 0.08],
          kind: 'import',
          label: 'INSERT',
        });
      });
  }

  // Join connectors for joinMatch
  if (action === 'joinMatch' && frame.joinConnections) {
    const leftCount = frame.joinLeftColsCount ?? Math.floor(cols.length / 2);
    const leftW = colWidths.slice(0, leftCount).reduce((a, b) => a + b, 0);
    const seamX = -totalWidth / 2 + leftW;

    primaryRows.forEach((pr, idx) => {
      const conn = frame.joinConnections?.[idx];
      if (!conn) return;
      const start: [number, number, number] = [seamX - 0.55, pr.position[1], 0.14];
      const end: [number, number, number] = [seamX + 0.55, pr.position[1], 0.14];
      curves.push({
        id: `jline_${pr.id}`,
        start,
        mid: [seamX, pr.position[1] + 0.16, 0.34],
        end,
        kind: conn.matched ? 'join-match' : 'join-miss',
        label: conn.matched ? String(conn.leftKeyValue ?? '') : 'NULL',
      });
    });
  }

  // Sort arrows
  if (action === 'sort' && frame.sortSpecs && frame.sortSpecs.length > 0) {
    let cursorX = -totalWidth / 2;
    cols.forEach((col, cIdx) => {
      const w = colWidths[cIdx];
      const spec = frame.sortSpecs?.find((s) => s.column.toLowerCase() === col.toLowerCase());
      if (spec) {
        sortArrows.push({
          x: cursorX + w / 2,
          y: topY + 1.15,
          direction: spec.direction,
        });
      }
      cursorX += w;
    });
  }

  // Limit window
  let limitWindowBounds: SceneLayout['limitWindowBounds'];
  const showLimitWindow = action === 'limitOffset' && Boolean(frame.limitWindow);
  if (showLimitWindow && frame.limitWindow) {
    const { offset, limit } = frame.limitWindow;
    const startIdx = Math.min(offset, Math.max(0, count - 1));
    const endIdx = Math.min(count - 1, offset + limit - 1);
    const keptCount = Math.max(1, endIdx - startIdx + 1);
    const yStart = topY - startIdx * ROW_STEP_Y;
    const yEnd = topY - endIdx * ROW_STEP_Y;
    limitWindowBounds = {
      x: primaryX,
      y: (yStart + yEnd) / 2,
      width: totalWidth + 0.6,
      height: keptCount * ROW_STEP_Y + 0.24,
    };
  }

  const secondaryHeaderY = ((Math.max(1, secRows.length) - 1) * ROW_STEP_Y) / 2 + 0.87;

  const addrPad =
    action === 'loadTable' || action === 'loadSecondTable' || frame.stageMode === 'insert-stage'
      ? 1.45
      : 0.65;
  const filterPadRight =
    action === 'filterRows' || action === 'filterGroups' || frame.stageMode === 'insert-stage'
      ? 2.35
      : 0.75;
  const minX = primaryX - totalWidth / 2 - addrPad;
  const maxX = hasSecondary
    ? secondaryX + secTotalWidth / 2 + 0.75
    : primaryX + totalWidth / 2 + filterPadRight;
  const maxY = Math.max(
    primaryHeaderY + 0.72,
    hasSecondary ? secondaryHeaderY + 0.72 : -Infinity,
    sortArrows.length > 0 ? topY + 1.45 : -Infinity
  );
  const minY = showDisk ? diskY - 0.35 : bottomRowY - 0.55;

  return {
    primaryRows,
    secondaryRows,
    primaryHeaderPos: [primaryX, primaryHeaderY, 0],
    secondaryHeaderPos: hasSecondary ? [secondaryX, secondaryHeaderY, 0] : undefined,
    primaryColumns: cols,
    primaryColWidths: colWidths,
    primaryTotalWidth: totalWidth,
    primaryTableHeight: emptyChassisHeight,
    primaryColRoles,
    secondaryColumns: hasSecondary ? secCols : undefined,
    secondaryColWidths: hasSecondary ? secColWidths : undefined,
    secondaryTotalWidth: hasSecondary ? secTotalWidth : undefined,
    secondaryTableHeight: hasSecondary
      ? Math.max(0.8, secRows.length * ROW_STEP_Y + 0.25)
      : undefined,
    buckets,
    curves,
    showDiskPlatform: showDisk,
    diskPlatformPos: [primaryX, diskY, 0],
    diskPlatformWidth: totalWidth + 1.5,
    showScanBeam: action === 'filterRows' || action === 'filterGroups',
    scanBeamRange: {
      topY: topY + 0.35,
      bottomY: topY - Math.max(0, count - 1) * ROW_STEP_Y - 0.35,
      x: primaryX,
      width: totalWidth + 0.85,
    },
    showLimitWindow,
    limitWindowBounds,
    sortArrows,
    bounds: {
      minX,
      maxX,
      minY,
      maxY,
      minZ: action === 'filterRows' || action === 'filterGroups' ? -1.4 : -0.25,
      maxZ: 0.65,
    },
  };
}
