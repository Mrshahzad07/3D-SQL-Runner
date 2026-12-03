import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getAllTraces,
  getModules,
  getTraceForProblem,
  useTheatreStore,
} from './store/useTheatreStore';
import { TopBar } from './components/TopBar';
import { LeftPanel } from './components/LeftPanel';
import { ProblemDrawer } from './components/ProblemDrawer';
import { InternalsOverlay } from './components/InternalsOverlay';
import { ResultDock } from './components/ResultDock';
import { EmptyCurriculumView, TraceErrorView } from './components/EmptyWorkspace';
import { DatabaseTablesModal } from './components/DatabaseTablesModal';
import { CompletionCelebrationModal } from './components/CompletionCelebrationModal';
import { LandingPage } from './components/LandingPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SqlTheatreCanvas } from './scene/SqlTheatreCanvas';
import { getProgressionContext } from './utils/curriculumProgression';
import type { StepTraceFrame } from './types/problem';

export function App() {
  const {
    viewMode,
    problemId,
    selectedModuleId,
    stepIndex,
    prevStepIndex,
    theme,
    isPlaying,
    speed,
    showInternals,
    presenterMode,
    leftWidthPct,
    problemDrawerOpen,
    tablesModalOpen,
    completedProblemIds,
    pendingCelebration,
    setViewMode,
    launchWorkspace,
    selectModule,
    selectProblem,
    goNextQuestion,
    goPrevQuestion,
    confirmCelebrationNext,
    dismissCelebration,
    nextStep,
    prevStep,
    goToStep,
    reset,
    toggleTheme,
    togglePlay,
    setSpeed,
    toggleInternals,
    togglePresenterMode,
    recenterCamera,
    setLeftWidthPct,
    setProblemDrawerOpen,
    setTablesModalOpen,
    toggleTablesModal,
  } = useTheatreStore();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const isResizingRef = useRef(false);

  // Sync theme attribute on root element for CSS custom properties
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const modules = useMemo(() => getModules(), []);
  const allTraces = useMemo(() => getAllTraces(), []);
  const devMismatchCount = useMemo(
    () => allTraces.filter((t) => !t.matchesExpected).length,
    [allTraces]
  );

  const trace = getTraceForProblem(problemId);
  const problem = trace?.problem ?? null;
  const currentModuleTitle = modules.find(
    (m) => m.id === (problem?.moduleId ?? selectedModuleId)
  )?.title;

  const clampedStep = trace ? Math.max(0, Math.min(stepIndex, trace.frames.length - 1)) : 0;
  const frame = trace ? trace.frames[clampedStep] : null;
  const prevFrame: StepTraceFrame | undefined =
    trace && prevStepIndex !== null && prevStepIndex !== clampedStep
      ? trace.frames[prevStepIndex]
      : undefined;

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts for classroom / presenter clicker control
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (viewMode === 'landing') return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.code === 'Space' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prevStep();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        reset();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        toggleInternals();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePresenterMode();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        toggleTheme();
      } else if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        toggleTablesModal();
      } else if (e.key === 'Escape') {
        setProblemDrawerOpen(false);
        setTablesModalOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    nextStep,
    prevStep,
    reset,
    toggleFullscreen,
    toggleInternals,
    togglePresenterMode,
    toggleTheme,
    toggleTablesModal,
    setProblemDrawerOpen,
    setTablesModalOpen,
    viewMode,
  ]);

  // Auto-play interval
  useEffect(() => {
    if (!isPlaying || !trace) return;
    const intervalMs = Math.round(1800 / speed);
    const id = window.setInterval(() => {
      nextStep();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, speed, nextStep, trace]);

  // Resizable divider drag handlers
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPct(pct);
    };

    const onMouseUp = () => {
      if (isResizingRef.current) {
        isResizingRef.current = false;
        document.body.style.cursor = '';
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [setLeftWidthPct]);

  if (viewMode === 'landing') {
    return (
      <LandingPage
        theme={theme}
        completedIds={completedProblemIds}
        onToggleTheme={toggleTheme}
        onLaunchWorkspace={launchWorkspace}
      />
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <TopBar
        problem={problem}
        moduleCount={modules.length}
        moduleTitle={currentModuleTitle}
        stepIndex={clampedStep}
        totalSteps={trace?.frames.length ?? 0}
        theme={theme}
        isPlaying={isPlaying}
        speed={speed}
        showInternals={showInternals}
        tablesOpen={tablesModalOpen}
        presenterMode={presenterMode}
        isFullscreen={isFullscreen}
        devMismatchCount={devMismatchCount}
        onGoHome={() => setViewMode('landing')}
        onOpenProblems={() => setProblemDrawerOpen(!problemDrawerOpen)}
        onToggleTables={toggleTablesModal}
        onPrev={prevStep}
        onNext={nextStep}
        onToggleTheme={toggleTheme}
        onTogglePlay={togglePlay}
        onSetSpeed={setSpeed}
        onReset={reset}
        onRecenter={recenterCamera}
        onToggleInternals={toggleInternals}
        onTogglePresenter={togglePresenterMode}
        onToggleFullscreen={toggleFullscreen}
      />

      <ProblemDrawer
        open={problemDrawerOpen}
        modules={modules}
        selectedModuleId={selectedModuleId}
        traces={allTraces}
        currentProblemId={problem?.id ?? null}
        completedIds={completedProblemIds}
        onSelectModule={selectModule}
        onSelectProblem={selectProblem}
        onClose={() => setProblemDrawerOpen(false)}
      />

      <DatabaseTablesModal open={tablesModalOpen} onClose={() => setTablesModalOpen(false)} />

      <CompletionCelebrationModal
        celebration={pendingCelebration}
        onConfirmNext={confirmCelebrationNext}
        onDismiss={dismissCelebration}
      />

      {trace?.error && problem ? (
        <TraceErrorView
          problem={problem}
          errorMessage={trace.error}
          onOpenModules={() => setProblemDrawerOpen(true)}
        />
      ) : problem && frame ? (
        <main ref={splitContainerRef} className="flex-1 flex min-h-0 w-full bg-[var(--bg-canvas)]">
          {/* LEFT PANEL (40% default, resizable) */}
          <section
            style={{ width: `${leftWidthPct}%` }}
            className="h-full shrink-0 border-r border-[var(--border-subtle)] min-w-[320px]"
          >
            <LeftPanel
              problem={problem}
              stepIndex={clampedStep}
              frame={frame}
              theme={theme}
              presenterMode={presenterMode}
              completedIds={completedProblemIds}
              onGoToStep={goToStep}
              onPrevQuestion={goPrevQuestion}
              onNextQuestion={goNextQuestion}
            />
          </section>

          {/* Resizable divider */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize query and 3D panels"
            onMouseDown={() => {
              isResizingRef.current = true;
              document.body.style.cursor = 'col-resize';
            }}
            className="w-1.5 h-full shrink-0 bg-[var(--bg-canvas)] hover:bg-[var(--accent-teal)]/50 active:bg-[var(--accent-teal)] transition-colors cursor-col-resize border-r border-[var(--border-subtle)]"
          />

          {/* RIGHT PANEL (60% default): 3D Stage + Overlays */}
          <section className="relative flex-1 h-full min-w-0 bg-[var(--bg-canvas)] overflow-hidden">
            <ErrorBoundary title="3D Stage Unavailable" onReset={reset}>
              <SqlTheatreCanvas
                problemId={problem.id}
                frame={frame}
                prevFrame={prevFrame}
                theme={theme}
                onCanvasClickNext={nextStep}
              />
            </ErrorBoundary>

            <InternalsOverlay visible={showInternals && !presenterMode} frame={frame} />
            <ResultDock
              frame={frame}
              nextLabel={(() => {
                const prog = getProgressionContext(problem.id);
                if (!prog) return 'Next Question';
                if (prog.nextProblemInSameSub) return 'Next Question';
                if (prog.nextSubtopic) return 'Finish Subtopic';
                return prog.nextModule ? 'Finish Module' : 'Complete Guide';
              })()}
              onNextQuestion={goNextQuestion}
            />
          </section>
        </main>
      ) : (
        <EmptyCurriculumView
          leftWidthPct={leftWidthPct}
          onOpenModules={() => setProblemDrawerOpen(true)}
          onViewTables={() => setTablesModalOpen(true)}
        />
      )}
    </div>
  );
}

export default App;
