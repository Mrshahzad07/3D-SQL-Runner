import { create } from 'zustand';
import { MODULES, PROBLEMS } from '../problems';
import { traceProblem } from '../engine/traceEngine';
import { getProgressionContext } from '../utils/curriculumProgression';
import type { ProblemExecutionTrace, SqlModule, StepTraceFrame } from '../types/problem';

export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;
export type CameraMode = 'auto' | 'free';
export type ThemeMode = 'dark' | 'light';
export type AppViewMode = 'landing' | 'workspace';

export interface CelebrationState {
  kind: 'subtopic' | 'module' | 'curriculum';
  completedTitle: string;
  completedCount: number;
  nextTitle?: string;
  nextItemCount?: number;
  nextProblemId?: number;
}

const TRACES_BY_ID: Record<number, ProblemExecutionTrace> = {};
for (const p of PROBLEMS) {
  try {
    TRACES_BY_ID[p.id] = traceProblem(p);
  } catch (err) {
    TRACES_BY_ID[p.id] = {
      problem: p,
      frames: [],
      finalResult: { columns: [], rows: [] },
      matchesExpected: false,
      error: err instanceof Error ? err.message : 'Failed to parse or trace SQL query.',
    };
  }
}

function getInitialTheme(): ThemeMode {
  try {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('sql-theatre-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'dark';
}

function getInitialCompleted(): number[] {
  try {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('sql-theatre-completed');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((n): n is number => typeof n === 'number');
        }
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return [];
}

function saveCompleted(ids: number[]): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('sql-theatre-completed', JSON.stringify(ids));
    }
  } catch {
    // Ignore storage access errors
  }
}

function buildCelebrationForBoundary(
  problemId: number,
  preferModuleOverSubtopic: boolean
): CelebrationState | null {
  const ctx = getProgressionContext(problemId);
  if (!ctx) return null;

  if (preferModuleOverSubtopic || !ctx.nextSubtopic) {
    if (ctx.nextModule) {
      const nextModFirst = ctx.nextModule.subtopics[0]?.problems[0];
      const nextModTotal = ctx.nextModule.subtopics.reduce((acc, s) => acc + s.problems.length, 0);
      return {
        kind: 'module',
        completedTitle: ctx.module.title,
        completedCount: ctx.modTotal,
        nextTitle: ctx.nextModule.title,
        nextItemCount: nextModTotal,
        nextProblemId: nextModFirst?.id,
      };
    }
    return {
      kind: 'curriculum',
      completedTitle: 'SQL Interview Master Guide',
      completedCount: PROBLEMS.length,
      nextTitle: MODULES[0]?.title,
      nextItemCount: MODULES[0]?.subtopics.reduce((acc, s) => acc + s.problems.length, 0),
      nextProblemId: MODULES[0]?.subtopics[0]?.problems[0]?.id,
    };
  }

  const nextSubFirst = ctx.nextSubtopic.problems[0];
  return {
    kind: 'subtopic',
    completedTitle: ctx.subtopic.title,
    completedCount: ctx.subTotal,
    nextTitle: ctx.nextSubtopic.title,
    nextItemCount: ctx.nextSubtopic.problems.length,
    nextProblemId: nextSubFirst?.id,
  };
}

interface TheatreState {
  viewMode: AppViewMode;
  problemId: number | null;
  selectedModuleId: string | null;
  stepIndex: number;
  prevStepIndex: number | null;
  theme: ThemeMode;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  showInternals: boolean;
  presenterMode: boolean;
  cameraMode: CameraMode;
  cameraResetSeq: number;
  panX: number;
  leftWidthPct: number;
  problemDrawerOpen: boolean;
  tablesModalOpen: boolean;
  completedProblemIds: number[];
  celebratedSubtopicIds: string[];
  celebratedModuleIds: string[];
  pendingCelebration: CelebrationState | null;

  // Actions
  setViewMode: (mode: AppViewMode) => void;
  launchWorkspace: (id?: number) => void;
  selectModule: (moduleId: string) => void;
  selectProblem: (id: number) => void;
  goNextQuestion: () => void;
  goPrevQuestion: () => void;
  confirmCelebrationNext: () => void;
  dismissCelebration: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
  reset: () => void;
  toggleTheme: () => void;
  togglePlay: () => void;
  setPlaying: (playing: boolean) => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  toggleInternals: () => void;
  togglePresenterMode: () => void;
  setCameraMode: (mode: CameraMode) => void;
  setPanX: (panX: number) => void;
  recenterCamera: () => void;
  setLeftWidthPct: (pct: number) => void;
  setProblemDrawerOpen: (open: boolean) => void;
  setTablesModalOpen: (open: boolean) => void;
  toggleTablesModal: () => void;
}

export function getModules(): SqlModule[] {
  return MODULES;
}

export function getTraceForProblem(problemId: number | null): ProblemExecutionTrace | null {
  if (problemId === null) return null;
  if (TRACES_BY_ID[problemId]) return TRACES_BY_ID[problemId];
  const first = PROBLEMS[0];
  return first ? (TRACES_BY_ID[first.id] ?? null) : null;
}

export function getAllTraces(): ProblemExecutionTrace[] {
  return PROBLEMS.map((p) => TRACES_BY_ID[p.id]);
}

export function getCurrentFrame(
  problemId: number | null,
  stepIndex: number
): StepTraceFrame | null {
  const trace = getTraceForProblem(problemId);
  if (!trace || trace.frames.length === 0) return null;
  const clamped = Math.max(0, Math.min(stepIndex, trace.frames.length - 1));
  return trace.frames[clamped];
}

export const useTheatreStore = create<TheatreState>((set, get) => ({
  viewMode: 'landing',
  problemId: PROBLEMS[0]?.id ?? null,
  selectedModuleId: MODULES[0]?.id ?? null,
  stepIndex: 0,
  prevStepIndex: null,
  theme: getInitialTheme(),
  isPlaying: false,
  speed: 1,
  showInternals: true,
  presenterMode: false,
  cameraMode: 'auto',
  cameraResetSeq: 0,
  panX: 0,
  leftWidthPct: 40,
  problemDrawerOpen: false,
  tablesModalOpen: false,
  completedProblemIds: getInitialCompleted(),
  celebratedSubtopicIds: [],
  celebratedModuleIds: [],
  pendingCelebration: null,

  setViewMode: (viewMode) => set({ viewMode }),

  launchWorkspace: (id) => {
    if (id !== undefined) {
      get().selectProblem(id);
    }
    set({ viewMode: 'workspace' });
  },

  selectModule: (moduleId) => {
    set({ selectedModuleId: moduleId });
  },

  selectProblem: (id) => {
    const trace = getTraceForProblem(id);
    if (!trace) return;
    set({
      problemId: trace.problem.id,
      selectedModuleId: trace.problem.moduleId ?? get().selectedModuleId,
      stepIndex: 0,
      prevStepIndex: null,
      isPlaying: false,
      cameraMode: 'auto',
      cameraResetSeq: get().cameraResetSeq + 1,
      panX: 0,
      problemDrawerOpen: false,
      pendingCelebration: null,
    });
  },

  goPrevQuestion: () => {
    const ctx = getProgressionContext(get().problemId);
    if (ctx?.prevProblem) {
      get().selectProblem(ctx.prevProblem.id);
    }
  },

  goNextQuestion: () => {
    const { problemId, completedProblemIds } = get();
    if (problemId === null) return;
    const nextCompleted = completedProblemIds.includes(problemId)
      ? completedProblemIds
      : [...completedProblemIds, problemId];
    if (nextCompleted !== completedProblemIds) {
      saveCompleted(nextCompleted);
    }

    const ctx = getProgressionContext(problemId);
    if (!ctx) return;

    if (ctx.nextProblemInSameSub) {
      set({ completedProblemIds: nextCompleted });
      get().selectProblem(ctx.nextProblemInSameSub.id);
      return;
    }

    const celebration = buildCelebrationForBoundary(problemId, ctx.isLastInModule);
    set({
      completedProblemIds: nextCompleted,
      isPlaying: false,
      pendingCelebration: celebration,
    });
  },

  confirmCelebrationNext: () => {
    const pending = get().pendingCelebration;
    set({ pendingCelebration: null });
    if (pending?.nextProblemId !== undefined) {
      get().selectProblem(pending.nextProblemId);
    }
  },

  dismissCelebration: () => {
    set({ pendingCelebration: null });
  },

  nextStep: () => {
    const {
      problemId,
      stepIndex,
      completedProblemIds,
      celebratedSubtopicIds,
      celebratedModuleIds,
    } = get();
    const trace = getTraceForProblem(problemId);
    if (!trace) return;
    if (stepIndex < trace.frames.length - 1) {
      const nextIdx = stepIndex + 1;
      const reachedEnd = nextIdx === trace.frames.length - 1;
      if (reachedEnd && problemId !== null) {
        const nextCompleted = completedProblemIds.includes(problemId)
          ? completedProblemIds
          : [...completedProblemIds, problemId];
        if (nextCompleted !== completedProblemIds) saveCompleted(nextCompleted);

        const ctx = getProgressionContext(problemId);
        let nextCelebration: CelebrationState | null = null;
        let nextCelSubs = celebratedSubtopicIds;
        let nextCelMods = celebratedModuleIds;

        if (ctx) {
          const completedSet = new Set(nextCompleted);
          const subAllSolved = ctx.subtopic.problems.every((p) => completedSet.has(p.id));
          const modAllSolved = ctx.module.subtopics.every((s) =>
            s.problems.every((p) => completedSet.has(p.id))
          );

          if (modAllSolved && !celebratedModuleIds.includes(ctx.module.id)) {
            nextCelMods = [...celebratedModuleIds, ctx.module.id];
            if (!nextCelSubs.includes(ctx.subtopic.id)) {
              nextCelSubs = [...nextCelSubs, ctx.subtopic.id];
            }
            nextCelebration = buildCelebrationForBoundary(problemId, true);
          } else if (subAllSolved && !celebratedSubtopicIds.includes(ctx.subtopic.id)) {
            nextCelSubs = [...celebratedSubtopicIds, ctx.subtopic.id];
            nextCelebration = buildCelebrationForBoundary(problemId, false);
          }
        }

        set({
          prevStepIndex: stepIndex,
          stepIndex: nextIdx,
          isPlaying: nextCelebration ? false : get().isPlaying,
          completedProblemIds: nextCompleted,
          celebratedSubtopicIds: nextCelSubs,
          celebratedModuleIds: nextCelMods,
          pendingCelebration: nextCelebration ?? get().pendingCelebration,
        });
      } else {
        set({ prevStepIndex: stepIndex, stepIndex: nextIdx });
      }
    } else {
      set({ isPlaying: false });
    }
  },

  prevStep: () => {
    const { stepIndex } = get();
    if (stepIndex > 0) {
      set({ prevStepIndex: stepIndex, stepIndex: stepIndex - 1, isPlaying: false });
    }
  },

  goToStep: (index) => {
    const {
      problemId,
      stepIndex,
      completedProblemIds,
      celebratedSubtopicIds,
      celebratedModuleIds,
    } = get();
    const trace = getTraceForProblem(problemId);
    if (!trace) return;
    const clamped = Math.max(0, Math.min(index, trace.frames.length - 1));
    if (clamped === trace.frames.length - 1 && problemId !== null) {
      const nextCompleted = completedProblemIds.includes(problemId)
        ? completedProblemIds
        : [...completedProblemIds, problemId];
      if (nextCompleted !== completedProblemIds) saveCompleted(nextCompleted);

      const ctx = getProgressionContext(problemId);
      let nextCelebration: CelebrationState | null = null;
      let nextCelSubs = celebratedSubtopicIds;
      let nextCelMods = celebratedModuleIds;

      if (ctx) {
        const completedSet = new Set(nextCompleted);
        const subAllSolved = ctx.subtopic.problems.every((p) => completedSet.has(p.id));
        const modAllSolved = ctx.module.subtopics.every((s) =>
          s.problems.every((p) => completedSet.has(p.id))
        );

        if (modAllSolved && !celebratedModuleIds.includes(ctx.module.id)) {
          nextCelMods = [...celebratedModuleIds, ctx.module.id];
          if (!nextCelSubs.includes(ctx.subtopic.id)) {
            nextCelSubs = [...nextCelSubs, ctx.subtopic.id];
          }
          nextCelebration = buildCelebrationForBoundary(problemId, true);
        } else if (subAllSolved && !celebratedSubtopicIds.includes(ctx.subtopic.id)) {
          nextCelSubs = [...celebratedSubtopicIds, ctx.subtopic.id];
          nextCelebration = buildCelebrationForBoundary(problemId, false);
        }
      }

      set({
        prevStepIndex: stepIndex,
        stepIndex: clamped,
        isPlaying: false,
        completedProblemIds: nextCompleted,
        celebratedSubtopicIds: nextCelSubs,
        celebratedModuleIds: nextCelMods,
        pendingCelebration: nextCelebration ?? get().pendingCelebration,
      });
    } else {
      set({ prevStepIndex: stepIndex, stepIndex: clamped, isPlaying: false });
    }
  },

  reset: () => {
    set((s) => ({
      prevStepIndex: null,
      stepIndex: 0,
      isPlaying: false,
      cameraMode: 'auto',
      cameraResetSeq: s.cameraResetSeq + 1,
      panX: 0,
    }));
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('sql-theatre-theme', next);
      }
    } catch {
      // Ignore storage access errors
    }
    set({ theme: next });
  },

  togglePlay: () => {
    const { problemId, stepIndex, isPlaying } = get();
    const trace = getTraceForProblem(problemId);
    if (!trace) return;
    if (!isPlaying && stepIndex >= trace.frames.length - 1) {
      set({ prevStepIndex: null, stepIndex: 0, isPlaying: true });
    } else {
      set({ isPlaying: !isPlaying });
    }
  },

  setPlaying: (playing) => set({ isPlaying: playing }),
  setSpeed: (speed) => set({ speed }),
  toggleInternals: () => set((s) => ({ showInternals: !s.showInternals })),
  togglePresenterMode: () => set((s) => ({ presenterMode: !s.presenterMode })),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  setPanX: (panX) => set({ panX: Math.max(-1, Math.min(1, panX)) }),
  recenterCamera: () =>
    set((s) => ({
      cameraMode: 'auto',
      cameraResetSeq: s.cameraResetSeq + 1,
      panX: 0,
    })),
  setLeftWidthPct: (pct) => set({ leftWidthPct: Math.max(28, Math.min(60, pct)) }),
  setProblemDrawerOpen: (open) => set({ problemDrawerOpen: open }),
  setTablesModalOpen: (open) => set({ tablesModalOpen: open }),
  toggleTablesModal: () => set((s) => ({ tablesModalOpen: !s.tablesModalOpen })),
}));
