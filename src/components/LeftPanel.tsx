import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { ProblemDefinition, StepTraceFrame } from '../types/problem';
import type { ThemeMode } from '../store/useTheatreStore';
import { getProgressionContext } from '../utils/curriculumProgression';
import { QueryEditor } from './QueryEditor';
import { ExecutionOrderTracker } from './ExecutionOrderTracker';

interface LeftPanelProps {
  problem: ProblemDefinition;
  stepIndex: number;
  frame: StepTraceFrame;
  theme: ThemeMode;
  presenterMode: boolean;
  completedIds: number[];
  onGoToStep: (idx: number) => void;
  onPrevQuestion: () => void;
  onNextQuestion: () => void;
}

const DIFFICULTY_STYLES: Record<ProblemDefinition['difficulty'], string> = {
  Easy: 'border-[var(--accent-teal)]/45 text-[var(--accent-teal)] bg-[var(--accent-teal-bg)]',
  Medium: 'border-[var(--accent-amber)]/45 text-[var(--accent-amber)] bg-[var(--accent-amber-bg)]',
  Hard: 'border-[var(--accent-indigo)]/45 text-[var(--accent-indigo)] bg-[var(--accent-indigo-bg)]',
};

export function LeftPanel({
  problem,
  stepIndex,
  frame,
  theme,
  presenterMode,
  completedIds,
  onGoToStep,
  onPrevQuestion,
  onNextQuestion,
}: LeftPanelProps) {
  const prog = getProgressionContext(problem.id);
  const completedSet = new Set(completedIds);
  const isSolved = completedSet.has(problem.id);
  const subSolvedCount = prog
    ? prog.subtopic.problems.filter((p) => completedSet.has(p.id)).length
    : 0;
  const nextBtnLabel = !prog
    ? 'Next Question'
    : prog.nextProblemInSameSub
      ? 'Next Question'
      : prog.nextSubtopic
        ? 'Finish Subtopic'
        : prog.nextModule
          ? 'Finish Module'
          : 'Complete Guide';

  return (
    <div className="h-full w-full flex flex-col justify-between gap-3 p-4 bg-[var(--bg-canvas)] overflow-y-auto">
      <div className="flex flex-col gap-3">
        {/* 1. Exercise statement card */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3">
          {prog && (
            <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-[var(--border-subtle)]/70 text-xs">
              <span className="font-medium text-[var(--accent-indigo)] truncate">
                {prog.module.title} · {prog.subtopic.title}
              </span>
              <span className="shrink-0 font-mono-code text-[var(--text-secondary)]">
                Q {prog.probIndexInSub + 1}/{prog.subTotal} ({subSolvedCount}/{prog.subTotal} done)
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-mono-code text-[var(--text-secondary)]">
                #{problem.id}
              </span>
              <h1 className="text-lg font-semibold text-[var(--text-primary)] truncate">
                {problem.title}
              </h1>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isSolved && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[var(--accent-teal)]/45 bg-[var(--accent-teal-bg)] text-[11px] font-medium text-[var(--accent-teal)]">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Solved</span>
                </span>
              )}
              <span
                className={`px-2.5 py-0.5 rounded-full border text-xs font-medium ${DIFFICULTY_STYLES[problem.difficulty]}`}
              >
                {problem.difficulty}
              </span>
            </div>
          </div>
          <p
            className={`text-[var(--text-primary)] opacity-90 leading-snug ${
              presenterMode ? 'text-lg' : 'text-base'
            }`}
          >
            {problem.statement}
          </p>
        </div>

        {/* 2. Read-only structured SQL Query editor (all lines visible) */}
        <QueryEditor
          problem={problem}
          stepIndex={stepIndex}
          theme={theme}
          presenterMode={presenterMode}
        />

        {/* 3. Plain-English explanation card */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3">
          <p
            className={`text-[var(--text-primary)] leading-relaxed ${
              presenterMode ? 'text-lg font-medium' : 'text-base'
            }`}
          >
            {frame.step.explain}
          </p>
        </div>

        {/* 3b. Interview Answer Summary ("Why it works") */}
        {problem.answerSummary && (
          <div className="rounded-xl border border-[var(--accent-teal)]/30 bg-[var(--accent-teal-bg)]/50 px-4 py-2.5">
            <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--accent-teal)] font-semibold mb-1">
              Answer &amp; Why It Works
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-primary)] opacity-90 leading-relaxed">
              {problem.answerSummary}
            </p>
          </div>
        )}

        {/* 4. Execution-order tracker */}
        <ExecutionOrderTracker problem={problem} stepIndex={stepIndex} />
      </div>

      {/* 5. Step dots & Question Navigation */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onPrevQuestion}
          disabled={!prog?.prevProblem}
          title={prog?.prevProblem ? `Previous: #${prog.prevProblem.id}` : 'First question'}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-teal)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Prev Q</span>
        </button>

        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          {(problem.steps ?? []).map((s, idx) => {
            const isCurrent = idx === stepIndex;
            const isPast = idx < stepIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onGoToStep(idx)}
                title={`Step ${idx + 1}: ${s.clause ?? s.action}`}
                aria-label={`Jump to step ${idx + 1}`}
                className={`rounded-full transition-all cursor-pointer ${
                  isCurrent
                    ? 'w-6 h-2.5 bg-[var(--accent-teal)]'
                    : isPast
                      ? 'w-2.5 h-2.5 bg-[var(--accent-cyan)] opacity-75 hover:opacity-100'
                      : 'w-2.5 h-2.5 bg-[var(--border-subtle)] hover:bg-[var(--text-secondary)]'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={onNextQuestion}
          title={
            prog?.nextProblemInSameSub
              ? `Next: #${prog.nextProblemInSameSub.id}`
              : 'Complete subtopic / module and advance'
          }
          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[var(--accent-teal)] text-slate-950 font-semibold text-xs hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          <span>{nextBtnLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
