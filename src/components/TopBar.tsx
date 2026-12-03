import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Crosshair,
  FolderOpen,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Sun,
  Table2,
} from 'lucide-react';
import type { PlaybackSpeed, ThemeMode } from '../store/useTheatreStore';
import type { ProblemDefinition } from '../types/problem';

interface TopBarProps {
  problem: ProblemDefinition | null;
  moduleCount: number;
  moduleTitle?: string;
  stepIndex: number;
  totalSteps: number;
  theme: ThemeMode;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  showInternals: boolean;
  tablesOpen: boolean;
  presenterMode: boolean;
  isFullscreen: boolean;
  devMismatchCount: number;
  onGoHome?: () => void;
  onOpenProblems: () => void;
  onToggleTables: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleTheme: () => void;
  onTogglePlay: () => void;
  onSetSpeed: (speed: PlaybackSpeed) => void;
  onReset: () => void;
  onRecenter: () => void;
  onToggleInternals: () => void;
  onTogglePresenter: () => void;
  onToggleFullscreen: () => void;
}

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 1.5, 2];

export function TopBar({
  problem,
  moduleCount,
  moduleTitle,
  stepIndex,
  totalSteps,
  theme,
  isPlaying,
  speed,
  showInternals,
  tablesOpen,
  presenterMode,
  isFullscreen,
  devMismatchCount,
  onGoHome,
  onOpenProblems,
  onToggleTables,
  onPrev,
  onNext,
  onToggleTheme,
  onTogglePlay,
  onSetSpeed,
  onReset,
  onRecenter,
  onToggleInternals,
  onTogglePresenter,
  onToggleFullscreen,
}: TopBarProps) {
  const hasSteps = totalSteps > 0;

  return (
    <header className="h-14 shrink-0 w-full bg-[var(--bg-card)] border-b border-[var(--border-subtle)] px-4 flex items-center justify-between gap-3 overflow-x-auto">
      {/* Module & Problem Selector */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onGoHome}
          title="Back to SQL Theatre 3D Landing Overview"
          className="text-base font-semibold tracking-tight text-[var(--accent-teal)] hover:opacity-80 transition-opacity cursor-pointer"
        >
          SQL Theatre
        </button>

        <button
          type="button"
          onClick={onOpenProblems}
          title={
            problem
              ? `Current: ${moduleTitle ? `${moduleTitle} · ` : ''}#${problem.id} ${problem.title}`
              : 'Browse curriculum modules and questions'
          }
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--accent-teal)] bg-[var(--bg-card)] text-sm font-medium text-[var(--text-primary)] whitespace-nowrap transition-colors cursor-pointer"
        >
          {moduleCount === 0 ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-amber)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-amber)]" />
              <span>No Modules</span>
            </span>
          ) : (
            <>
              <FolderOpen className="w-4 h-4 text-[var(--accent-teal)] shrink-0" />
              <span>View Modules</span>
              <span className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-xs font-mono-code text-[var(--accent-cyan)]">
                {moduleCount}
              </span>
            </>
          )}
          <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
        </button>

        <button
          type="button"
          onClick={onToggleTables}
          title="View all bharat_store tables (V)"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
            tablesOpen
              ? 'border-[var(--accent-teal)] text-[var(--accent-teal)] bg-[var(--accent-teal-bg)]'
              : 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-teal)]'
          }`}
        >
          <Table2 className="w-4 h-4 text-[var(--accent-teal)]" />
          <span>View Tables</span>
        </button>

        {import.meta.env.DEV && devMismatchCount > 0 && (
          <span
            title={`${devMismatchCount} problem(s) do not match expected output`}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--accent-amber)]/50 text-xs text-[var(--accent-amber)]"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{devMismatchCount}</span>
          </span>
        )}
      </div>

      {/* Step & Playback */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="px-2.5 py-1 font-mono-code text-sm font-medium text-[var(--accent-cyan)]">
          Step {hasSteps ? stepIndex + 1 : 0} / {totalSteps}
        </span>

        <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] overflow-hidden">
          <button
            type="button"
            onClick={onPrev}
            disabled={!hasSteps || stepIndex <= 0}
            title="Previous step (Left Arrow)"
            className="px-2.5 py-1.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>
          <div className="w-px h-5 bg-[var(--border-subtle)]" />
          <button
            type="button"
            onClick={onNext}
            disabled={!hasSteps || stepIndex >= totalSteps - 1}
            title="Next step (Space / Right Arrow)"
            className="px-2.5 py-1.5 text-sm text-[var(--accent-teal)] hover:bg-[var(--accent-teal-bg)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer inline-flex items-center gap-1 font-medium"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onTogglePlay}
          disabled={!hasSteps}
          title={isPlaying ? 'Pause auto-play' : 'Auto-play'}
          className={`px-2.5 py-1.5 rounded-lg border text-sm inline-flex items-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer ${
            isPlaying
              ? 'border-[var(--accent-teal)] text-[var(--accent-teal)] bg-[var(--accent-teal-bg)]'
              : 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--text-secondary)]'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] p-0.5">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSetSpeed(s)}
              className={`px-1.5 py-1 rounded text-xs font-mono-code transition-colors cursor-pointer ${
                speed === s
                  ? 'bg-[var(--accent-teal-bg)] text-[var(--accent-teal)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* View, Theme & Camera Controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onReset}
          disabled={!hasSteps}
          title="Reset (R)"
          className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-secondary)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onRecenter}
          disabled={!hasSteps}
          title="Re-center camera"
          className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-secondary)] disabled:opacity-35 disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Crosshair className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Re-center</span>
        </button>

        <button
          type="button"
          onClick={onToggleInternals}
          title="Internals (I)"
          className={`px-2.5 py-1.5 rounded-lg border text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            showInternals
              ? 'border-[var(--accent-amber)] text-[var(--accent-amber)] bg-[var(--accent-amber-bg)]'
              : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Internals</span>
        </button>

        <button
          type="button"
          onClick={onTogglePresenter}
          title="Presenter mode (P)"
          className={`px-2.5 py-1.5 rounded-lg border text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            presenterMode
              ? 'border-[var(--accent-indigo)] text-[var(--accent-indigo)] bg-[var(--accent-indigo-bg)]'
              : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Presentation className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Presenter</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode (T)' : 'Switch to Dark Mode (T)'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] hover:border-[var(--accent-teal)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-[var(--accent-amber)]" />
          ) : (
            <Moon className="w-4 h-4 text-[var(--accent-indigo)]" />
          )}
          <span className="hidden xl:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title="Fullscreen (F)"
          className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-secondary)] transition-colors cursor-pointer"
          aria-label="Toggle fullscreen"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
