import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import type { ProblemDefinition, SqlClause } from '../types/problem';

interface ExecutionOrderTrackerProps {
  problem: ProblemDefinition;
  stepIndex: number;
}

export function ExecutionOrderTracker({ problem, stepIndex }: ExecutionOrderTrackerProps) {
  const steps = problem.steps ?? [];
  const currentStep = steps[stepIndex];
  const activeClause = currentStep?.clause ?? null;
  const isResultStep = currentStep?.action === 'returnResult';

  const revealedClauses: SqlClause[] = [];
  const limitIdx = isResultStep ? steps.length - 1 : stepIndex;
  for (let i = 0; i <= Math.min(limitIdx, steps.length - 1); i++) {
    const clause = steps[i]?.clause;
    if (clause && !revealedClauses.includes(clause)) {
      revealedClauses.push(clause);
    }
  }

  const lastIndexByClause = new Map<SqlClause, number>();
  steps.forEach((s, idx) => {
    if (s.clause) lastIndexByClause.set(s.clause, idx);
  });

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)] font-medium">
          Execution Order
        </span>
        <span className="text-xs text-[var(--text-secondary)]">
          {activeClause ? (
            <span className="text-[var(--accent-teal)] font-semibold">Active: {activeClause}</span>
          ) : isResultStep ? (
            <span className="text-[var(--accent-cyan)] font-semibold">Pipeline complete</span>
          ) : (
            <span>Ready — step forward to reveal</span>
          )}
        </span>
      </div>

      {revealedClauses.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)] italic">
          Which clause runs first? Click{' '}
          <span className="font-semibold text-[var(--text-primary)] not-italic">Next</span> to
          reveal the execution pipeline step by step.
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-1.5">
          <AnimatePresence initial={false}>
            {revealedClauses.map((clause, i) => {
              const isActive = activeClause === clause;
              const lastIdx = lastIndexByClause.get(clause) ?? -1;
              const isDone = isResultStep || (!isActive && lastIdx < stepIndex);

              return (
                <motion.div
                  key={clause}
                  initial={{ opacity: 0, scale: 0.88, x: -6 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ duration: 0.22 }}
                  className="flex items-center gap-1.5"
                >
                  {i > 0 && (
                    <span className="text-[var(--text-secondary)] opacity-60 text-xs select-none">
                      →
                    </span>
                  )}
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono-code font-medium transition-colors duration-300 ${
                      isActive
                        ? 'border-[var(--accent-teal)] text-[var(--accent-teal)] bg-[var(--accent-teal-bg)]'
                        : isDone
                          ? 'border-[var(--accent-cyan)]/45 text-[var(--accent-cyan)] bg-[var(--accent-cyan-bg)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] bg-[var(--bg-card)]'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    ) : (
                      <span className="text-[10px] opacity-75">{i + 1}.</span>
                    )}
                    <span>{clause}</span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
