import { motion, AnimatePresence } from 'framer-motion';
import { HardDrive, Cpu, Hash, ArrowUpDown, Table2 } from 'lucide-react';
import type { MemoryRegion, StepTraceFrame } from '../types/problem';

interface InternalsOverlayProps {
  visible: boolean;
  frame: StepTraceFrame;
}

const REGIONS: { id: MemoryRegion; label: string; icon: typeof HardDrive }[] = [
  { id: 'disk', label: 'Disk pages', icon: HardDrive },
  { id: 'buf', label: 'Buffer pool', icon: Cpu },
  { id: 'hash', label: 'Hash table', icon: Hash },
  { id: 'sort', label: 'Sort buffer', icon: ArrowUpDown },
  { id: 'tmp', label: 'Result set', icon: Table2 },
];

export function InternalsOverlay({ visible, frame }: InternalsOverlayProps) {
  const activeMemory = frame.step.memory;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          style={{ backgroundColor: 'var(--bg-overlay)' }}
          className="pointer-events-auto absolute top-3 right-3 z-20 w-56 rounded-xl border border-[var(--border-subtle)] backdrop-blur-md p-3 shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
              Inside the Engine
            </span>
            <span className="text-[11px] font-mono-code font-semibold text-[var(--accent-amber)] uppercase">
              {activeMemory}
            </span>
          </div>

          <div className="space-y-1 mb-2.5">
            {REGIONS.map(({ id, label, icon: Icon }) => {
              const isActive = id === activeMemory;
              return (
                <div
                  key={id}
                  className={`flex items-center justify-between px-2 py-1 rounded-md border text-xs transition-all duration-300 ${
                    isActive
                      ? 'border-[var(--accent-teal)] bg-[var(--accent-teal-bg)] text-[var(--text-primary)] font-medium'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Icon
                      className={`w-3 h-3 ${
                        isActive ? 'text-[var(--accent-teal)]' : 'text-[var(--text-secondary)]'
                      }`}
                    />
                    <span>{label}</span>
                  </div>
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      isActive ? 'bg-[var(--accent-teal)]' : 'bg-[var(--border-subtle)]'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-2 space-y-1">
            <div className="text-xs font-mono-code font-medium text-[var(--accent-amber)] leading-snug">
              {frame.step.operator}
            </div>
            <div className="text-xs font-mono-code font-medium text-[var(--accent-cyan)]">
              Rows in {frame.rowsIn} → out {frame.rowsOut}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
