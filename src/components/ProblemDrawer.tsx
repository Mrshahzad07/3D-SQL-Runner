import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FileText,
  FolderOpen,
  Search,
  X,
} from 'lucide-react';
import type { ProblemExecutionTrace, SqlModule } from '../types/problem';

interface ProblemDrawerProps {
  open: boolean;
  modules: SqlModule[];
  selectedModuleId: string | null;
  traces: ProblemExecutionTrace[];
  currentProblemId: number | null;
  completedIds?: number[];
  onSelectModule: (moduleId: string) => void;
  onSelectProblem: (id: number) => void;
  onClose: () => void;
}

export function ProblemDrawer({
  open,
  modules,
  selectedModuleId,
  traces,
  currentProblemId,
  completedIds = [],
  onSelectModule,
  onSelectProblem,
  onClose,
}: ProblemDrawerProps) {
  const [search, setSearch] = useState('');
  const questionsPaneRef = useRef<HTMLDivElement | null>(null);
  const completedSet = new Set(completedIds);

  const traceMap = new Map<number, ProblemExecutionTrace>();
  for (const t of traces) traceMap.set(t.problem.id, t);

  const activeModule = modules.find((m) => m.id === selectedModuleId) ?? modules[0] ?? null;

  useEffect(() => {
    if (questionsPaneRef.current) {
      questionsPaneRef.current.scrollTop = 0;
    }
  }, [activeModule?.id]);

  const query = search.trim().toLowerCase();
  const filteredSubtopics = (activeModule?.subtopics ?? [])
    .map((sub) => {
      if (!query) return sub;
      const subMatches = sub.title.toLowerCase().includes(query);
      const matchingProblems = sub.problems.filter(
        (p) =>
          subMatches ||
          String(p.id).includes(query) ||
          p.title.toLowerCase().includes(query) ||
          p.statement.toLowerCase().includes(query) ||
          p.queryLines.join(' ').toLowerCase().includes(query)
      );
      return { ...sub, problems: matchingProblems };
    })
    .filter((sub) => !query || sub.problems.length > 0);

  const activeTotalQ = activeModule?.subtopics.reduce((acc, s) => acc + s.problems.length, 0) ?? 0;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[var(--bg-backdrop)] backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed top-14 left-4 right-4 sm:right-auto z-50 w-auto sm:w-[820px] max-w-[calc(100vw-2rem)] h-[min(80vh,680px)] flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl overflow-hidden"
          >
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-[var(--accent-teal)]" />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  View Modules ({modules.length})
                </span>
                {activeModule && (
                  <span className="text-xs font-mono-code text-[var(--text-secondary)]">
                    · {activeModule.subtopics.length} subtopics · {activeTotalQ} questions
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {modules.length > 0 && (
                  <label className="relative flex items-center">
                    <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Filter questions or SQL..."
                      className="pl-8 pr-3 py-1 w-48 sm:w-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-teal)]"
                    />
                  </label>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Close module selector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {modules.length === 0 ? (
              <div className="px-6 py-10 text-center space-y-3">
                <div className="mx-auto w-10 h-10 rounded-xl border border-[var(--accent-amber)]/40 bg-[var(--accent-amber-bg)] flex items-center justify-center text-[var(--accent-amber)]">
                  <FolderOpen className="w-5 h-5" />
                </div>
                <p className="text-base font-semibold text-[var(--text-primary)]">
                  No Curriculum Modules Found
                </p>
                <p className="max-w-md mx-auto text-sm text-[var(--text-secondary)] leading-relaxed">
                  Once modules are registered, all topics, subtopics, reference files, interview
                  questions, and verified queries will appear here for instant selection.
                </p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[260px_1fr] grid-rows-[185px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
                {/* Left Column: All Modules visible & independently scrollable */}
                <div className="h-full min-h-0 border-b md:border-b-0 md:border-r border-[var(--border-subtle)] overflow-y-auto overscroll-contain divide-y divide-[var(--border-subtle)]">
                  {modules.map((mod) => {
                    const isActiveMod = activeModule?.id === mod.id;
                    const qCount = mod.subtopics.reduce((acc, s) => acc + s.problems.length, 0);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => onSelectModule(mod.id)}
                        className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer ${
                          isActiveMod ? 'bg-[var(--accent-teal-bg)]' : 'hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              isActiveMod
                                ? 'text-[var(--accent-teal)]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {mod.title}
                          </span>
                          <span className="shrink-0 text-xs font-mono-code text-[var(--text-secondary)]">
                            {qCount}q
                          </span>
                        </div>
                        {mod.description && (
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                            {mod.description}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Right Column: Subtopics -> Interview Questions & Queries (scrollable up/down) */}
                <div
                  ref={questionsPaneRef}
                  className="h-full min-h-0 overflow-y-auto overscroll-contain p-3.5 space-y-4"
                >
                  {activeModule && activeModule.subtopics.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[var(--border-subtle)] px-4 py-8 text-center space-y-1">
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        No Subtopics in This Module Yet
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Subtopics, interview notes, and SQL exercises will appear here once added.
                      </p>
                    </div>
                  )}
                  {query && filteredSubtopics.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[var(--border-subtle)] px-4 py-8 text-center text-xs text-[var(--text-secondary)]">
                      No questions in {activeModule?.title} match &ldquo;{search}&rdquo;.
                    </div>
                  )}
                  {filteredSubtopics.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-lg border border-[var(--border-subtle)] overflow-hidden"
                    >
                      <div className="px-3.5 py-2 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <BookOpen className="w-3.5 h-3.5 text-[var(--accent-indigo)] shrink-0" />
                          <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                            {sub.title}
                          </span>
                        </div>
                        {sub.sourceFile && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono-code text-[var(--text-secondary)] shrink-0">
                            <FileText className="w-3 h-3" />
                            {sub.sourceFile}
                          </span>
                        )}
                      </div>

                      {sub.interviewNotes && (
                        <div className="px-3.5 py-2 text-xs text-[var(--text-secondary)] border-b border-[var(--border-subtle)]">
                          {sub.interviewNotes}
                        </div>
                      )}

                      {sub.problems.length === 0 ? (
                        <div className="px-3.5 py-3 text-xs text-[var(--text-secondary)] italic">
                          No queries added to this subtopic yet.
                        </div>
                      ) : (
                        <div className="divide-y divide-[var(--border-subtle)]">
                          {sub.problems.map((problem) => {
                            const trace = traceMap.get(problem.id);
                            const isSelected = problem.id === currentProblemId;
                            return (
                              <button
                                key={problem.id}
                                type="button"
                                onClick={() => onSelectProblem(problem.id)}
                                className={`w-full text-left px-3.5 py-2.5 transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[var(--accent-teal-bg)]'
                                    : 'hover:bg-[var(--bg-hover)]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-xs font-mono-code text-[var(--text-secondary)]">
                                      #{problem.id}
                                    </span>
                                    <span
                                      className={`text-sm font-medium truncate ${
                                        isSelected
                                          ? 'text-[var(--accent-teal)]'
                                          : 'text-[var(--text-primary)]'
                                      }`}
                                    >
                                      {problem.title}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    {completedSet.has(problem.id) && (
                                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[var(--accent-teal-bg)] text-[10px] font-medium text-[var(--accent-teal)]">
                                        Solved
                                      </span>
                                    )}
                                    {import.meta.env.DEV &&
                                      trace &&
                                      (trace.matchesExpected ? (
                                        <CheckCircle2
                                          className="w-3.5 h-3.5 text-[var(--accent-teal)]"
                                          aria-label="Expected result verified"
                                        />
                                      ) : (
                                        <AlertTriangle
                                          className="w-3.5 h-3.5 text-[var(--accent-amber)]"
                                          aria-label="Mismatch with expected result"
                                        />
                                      ))}
                                    <span className="text-xs px-2 py-0.5 rounded border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                                      {problem.difficulty}
                                    </span>
                                  </div>
                                </div>
                                <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                                  {problem.statement}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
