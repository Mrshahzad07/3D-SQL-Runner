import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Award, CheckCircle2, Sparkles, Trophy, X } from 'lucide-react';
import type { CelebrationState } from '../store/useTheatreStore';

interface CompletionCelebrationModalProps {
  celebration: CelebrationState | null;
  onConfirmNext: () => void;
  onDismiss: () => void;
}

const FLARE_PARTICLES = [
  { angle: -75, dist: 92, color: '#2DD4BF', size: 8, delay: 0.04 },
  { angle: -45, dist: 112, color: '#F5C26B', size: 10, delay: 0.08 },
  { angle: -18, dist: 96, color: '#8B8CF6', size: 7, delay: 0.02 },
  { angle: 12, dist: 114, color: '#67E8F9', size: 9, delay: 0.09 },
  { angle: 42, dist: 100, color: '#2DD4BF', size: 8, delay: 0.05 },
  { angle: 72, dist: 94, color: '#F5C26B', size: 10, delay: 0.07 },
  { angle: 110, dist: 90, color: '#FB7185', size: 8, delay: 0.03 },
  { angle: 145, dist: 105, color: '#8B8CF6', size: 9, delay: 0.06 },
  { angle: 175, dist: 92, color: '#2DD4BF', size: 7, delay: 0.08 },
  { angle: -115, dist: 98, color: '#67E8F9', size: 9, delay: 0.04 },
  { angle: -145, dist: 108, color: '#F5C26B', size: 8, delay: 0.1 },
  { angle: -170, dist: 88, color: '#FB7185', size: 7, delay: 0.06 },
];

export function CompletionCelebrationModal({
  celebration,
  onConfirmNext,
  onDismiss,
}: CompletionCelebrationModalProps) {
  return (
    <AnimatePresence>
      {celebration && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onDismiss}
            className="fixed inset-0 z-50 bg-[var(--bg-backdrop)] backdrop-blur-[3px]"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="pointer-events-auto relative w-full max-w-md rounded-2xl border border-[var(--accent-teal)]/60 bg-[var(--bg-card)] shadow-2xl overflow-hidden p-6 text-center"
            >
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close celebration dialog"
                className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Celebratory Burst Flares */}
              <div className="relative mx-auto w-24 h-24 flex items-center justify-center mb-3">
                {FLARE_PARTICLES.map((p, idx) => {
                  const rad = (p.angle * Math.PI) / 180;
                  const tx = Math.cos(rad) * p.dist;
                  const ty = Math.sin(rad) * p.dist;
                  return (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                      animate={{
                        x: [0, tx * 0.72, tx],
                        y: [0, ty * 0.72, ty],
                        scale: [0, 1.3, 0.2],
                        opacity: [1, 1, 0],
                        rotate: [0, 180],
                      }}
                      transition={{
                        duration: 1.15,
                        delay: p.delay,
                        ease: 'easeOut',
                      }}
                      style={{
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.color,
                      }}
                      className="absolute rounded-full pointer-events-none"
                    />
                  );
                })}

                <motion.div
                  initial={{ scale: 0.5, rotate: -12 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 16 }}
                  className={`w-16 h-16 rounded-2xl border flex items-center justify-center shadow-lg ${
                    celebration.kind === 'module' || celebration.kind === 'curriculum'
                      ? 'border-[var(--accent-amber)]/60 bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]'
                      : 'border-[var(--accent-teal)]/60 bg-[var(--accent-teal-bg)] text-[var(--accent-teal)]'
                  }`}
                >
                  {celebration.kind === 'subtopic' ? (
                    <Sparkles className="w-8 h-8" />
                  ) : celebration.kind === 'module' ? (
                    <Trophy className="w-8 h-8" />
                  ) : (
                    <Award className="w-8 h-8" />
                  )}
                </motion.div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--accent-teal)]/40 bg-[var(--accent-teal-bg)] text-xs font-mono-code font-semibold text-[var(--accent-teal)] mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {celebration.kind === 'subtopic'
                    ? 'SUBTOPIC COMPLETED'
                    : celebration.kind === 'module'
                      ? 'MODULE COMPLETED'
                      : 'ALL MODULES COMPLETED'}
                </span>
              </div>

              <h2 className="text-xl font-bold text-[var(--text-primary)] mb-1.5">
                {celebration.completedTitle}
              </h2>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                {celebration.kind === 'subtopic' ? (
                  <>
                    You have solved all{' '}
                    <span className="font-semibold text-[var(--text-primary)]">
                      {celebration.completedCount} queries
                    </span>{' '}
                    in this subtopic! Ready to switch to the next subtopic?
                  </>
                ) : celebration.kind === 'module' ? (
                  <>
                    You have finished all{' '}
                    <span className="font-semibold text-[var(--text-primary)]">
                      {celebration.completedCount} questions
                    </span>{' '}
                    across every subtopic in this module! Ready to move on to the next module?
                  </>
                ) : (
                  <>
                    Congratulations! You have solved all{' '}
                    <span className="font-semibold text-[var(--text-primary)]">
                      {celebration.completedCount} SQL interview queries
                    </span>{' '}
                    across all modules!
                  </>
                )}
              </p>

              {celebration.nextTitle && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 mb-5 text-left">
                  <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--accent-indigo)] font-semibold mb-0.5">
                    {celebration.kind === 'module'
                      ? 'Up Next · New Module'
                      : celebration.kind === 'subtopic'
                        ? 'Up Next · New Subtopic'
                        : 'Start Over'}
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {celebration.nextTitle}
                  </div>
                  {celebration.nextItemCount !== undefined && (
                    <div className="text-xs font-mono-code text-[var(--text-secondary)] mt-0.5">
                      {celebration.nextItemCount} queries ready
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onDismiss}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  Stay &amp; Review
                </button>
                {celebration.nextProblemId !== undefined && (
                  <button
                    type="button"
                    onClick={onConfirmNext}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[var(--accent-teal)] text-slate-950 font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer shadow-md"
                  >
                    <span>
                      {celebration.kind === 'subtopic'
                        ? 'Switch to Next Subtopic'
                        : celebration.kind === 'module'
                          ? 'Go to Next Module'
                          : 'Restart from Module 1'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
