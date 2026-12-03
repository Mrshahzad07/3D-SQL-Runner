import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, GripHorizontal } from 'lucide-react';
import type { StepTraceFrame } from '../types/problem';

interface ResultDockProps {
  frame: StepTraceFrame;
  nextLabel?: string;
  onNextQuestion?: () => void;
}

export function ResultDock({
  frame,
  nextLabel = 'Next Question',
  onNextQuestion,
}: ResultDockProps) {
  const show = frame.step.action === 'returnResult';
  const [customHeight, setCustomHeight] = useState<number | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dy = dragRef.current.startY - e.clientY;
      const maxH = Math.max(260, Math.round(window.innerHeight * 0.72));
      const nextH = Math.max(96, Math.min(maxH, dragRef.current.startHeight + dy));
      setCustomHeight(nextH);
    };

    const onPointerUp = () => {
      if (dragRef.current) {
        dragRef.current = null;
        document.body.style.cursor = '';
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const currentHeight = bodyRef.current?.getBoundingClientRect().height ?? 200;
    dragRef.current = { startY: e.clientY, startHeight: currentHeight };
    document.body.style.cursor = 'ns-resize';
  };

  const toggleExpand = () => {
    if (customHeight !== null && customHeight > 260) {
      setCustomHeight(null);
    } else {
      const maxH =
        typeof window !== 'undefined' ? Math.max(360, Math.round(window.innerHeight * 0.65)) : 520;
      setCustomHeight(maxH);
    }
  };

  const isExpanded = customHeight !== null && customHeight > 260;
  const isWide = frame.columns.length >= 6;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundColor: 'var(--bg-overlay)' }}
          className="pointer-events-auto absolute bottom-3 left-3 right-3 z-20 rounded-xl border border-[var(--accent-teal)]/50 backdrop-blur-md overflow-hidden shadow-xl flex flex-col"
        >
          {/* Draggable Top Handle Bar */}
          <div
            onPointerDown={handleDragStart}
            onDoubleClick={toggleExpand}
            title="Drag up or down to resize Final Result Set (double-click to toggle)"
            className="group flex items-center justify-center py-1 cursor-ns-resize bg-[var(--bg-elevated)]/60 hover:bg-[var(--accent-teal-bg)]/50 transition-colors select-none border-b border-[var(--border-subtle)]/60"
          >
            <GripHorizontal className="w-4 h-3 text-[var(--text-secondary)] group-hover:text-[var(--accent-teal)] transition-colors" />
          </div>

          <div
            onPointerDown={handleDragStart}
            className="flex items-center justify-between px-4 py-2 border-b border-[var(--border-subtle)] cursor-ns-resize select-none"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--accent-teal)]" />
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Final Result Set
              </span>
              <span className="hidden sm:inline text-[11px] text-[var(--text-secondary)]">
                (drag bar up to view all rows)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono-code font-medium text-[var(--accent-cyan)]">
                {frame.rows.length} {frame.rows.length === 1 ? 'row' : 'rows'} returned
              </span>
              {onNextQuestion && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onNextQuestion}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-teal)] text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>{nextLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={toggleExpand}
                title={isExpanded ? 'Collapse result dock' : 'Expand result dock'}
                aria-label={isExpanded ? 'Collapse result dock' : 'Expand result dock'}
                className="p-1 rounded border border-[var(--border-subtle)] hover:border-[var(--accent-teal)] text-[var(--text-secondary)] hover:text-[var(--accent-teal)] transition-colors cursor-pointer"
              >
                {isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div
            ref={bodyRef}
            style={customHeight !== null ? { height: `${customHeight}px` } : undefined}
            className={`${customHeight === null ? 'max-h-52' : ''} overflow-y-auto overflow-x-auto`}
          >
            <table
              className={`w-full text-left border-collapse font-mono-code ${
                isWide ? 'text-xs' : 'text-sm'
              }`}
            >
              <thead className="sticky top-0 z-10 bg-[var(--bg-card)] shadow-[0_1px_0_var(--border-subtle)]">
                <tr className="text-[var(--accent-indigo)]">
                  {frame.columns.map((col, idx) => (
                    <th
                      key={idx}
                      className={`${isWide ? 'px-2.5 py-2' : 'px-4 py-2'} font-semibold`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {frame.rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={Math.max(1, frame.columns.length)}
                      className="px-4 py-3 text-center text-xs text-[var(--text-secondary)] italic"
                    >
                      {frame.stageMode === 'create-columns'
                        ? 'Empty table created (0 rows) — schema and constraints are ready for INSERT.'
                        : frame.stageMode === 'truncate-empty'
                          ? 'Table truncated (0 rows) — all data cleared while schema columns remain intact.'
                          : '0 rows returned by query.'}
                    </td>
                  </tr>
                )}
                {frame.rows.map((row) => {
                  const hasHighlight = Boolean(row.changedCells?.some(Boolean));
                  return (
                    <tr
                      key={row.id}
                      className={`border-b border-[var(--border-subtle)]/60 last:border-b-0 hover:bg-[var(--accent-teal-bg)] ${
                        hasHighlight ? 'bg-[var(--accent-teal-bg)]/35' : ''
                      }`}
                    >
                      {row.cells.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`${
                            isWide ? 'px-2.5 py-1.5' : 'px-4 py-1.5'
                          } text-[var(--text-primary)] break-words`}
                        >
                          {cell === null ? (
                            <span className="text-[var(--text-secondary)] italic">NULL</span>
                          ) : typeof cell === 'number' ? (
                            <span className="text-[var(--accent-cyan)] font-medium">
                              {cell.toLocaleString()}
                            </span>
                          ) : (
                            String(cell)
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
