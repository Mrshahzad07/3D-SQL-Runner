import {
  AlertTriangle,
  BookOpen,
  Boxes,
  Cpu,
  Database,
  FileCode2,
  FolderOpen,
  Layers,
  Sparkles,
  Table2,
} from 'lucide-react';
import type { ProblemDefinition } from '../types/problem';

interface EmptyCurriculumViewProps {
  leftWidthPct: number;
  onOpenModules: () => void;
  onViewTables: () => void;
}

const BLUEPRINT_ITEMS = [
  {
    icon: FolderOpen,
    title: 'Modules',
    desc: 'Curriculum tracks organized by core SQL concepts in the top selector.',
  },
  {
    icon: BookOpen,
    title: 'Subtopics & Files',
    desc: 'Focused lesson groups pairing reference files with interview prompts.',
  },
  {
    icon: FileCode2,
    title: 'Questions & Answers',
    desc: 'Real table schemas, SQL queries, and verified expected outputs.',
  },
  {
    icon: Sparkles,
    title: '3D Step Playback',
    desc: 'Interactive scan, join, bucket, sort, and memory-zone animations.',
  },
];

const STANDBY_ZONES = ['Disk Pages', 'Buffer Pool', 'Hash Table', 'Sort Buffer', 'Result Set'];

export function EmptyCurriculumView({
  leftWidthPct,
  onOpenModules,
  onViewTables,
}: EmptyCurriculumViewProps) {
  return (
    <main className="flex-1 flex min-h-0 w-full bg-[var(--bg-canvas)]">
      {/* Left Panel: Missing Module Status + Blueprint */}
      <section
        style={{ width: `${leftWidthPct}%` }}
        className="h-full shrink-0 border-r border-[var(--border-subtle)] min-w-[320px] p-5 flex flex-col justify-between gap-4 overflow-y-auto bg-[var(--bg-canvas)]"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-[var(--accent-amber)]/45 bg-[var(--accent-amber-bg)] text-xs font-medium text-[var(--accent-amber)]">
                <Database className="w-3.5 h-3.5" />
                <span>No Modules Available</span>
              </div>
              <span className="text-xs font-mono-code text-[var(--text-secondary)]">0 loaded</span>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold text-[var(--text-primary)]">
                Curriculum Library Is Empty
              </h1>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                There are currently no SQL modules configured in this workspace. As soon as your
                module datasets are added, every subtopic, interview question, table schema, query,
                and verified answer will unlock here.
              </p>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onViewTables}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--accent-teal)] bg-[var(--accent-teal-bg)] text-sm font-medium text-[var(--accent-teal)] hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Table2 className="w-4 h-4" />
                <span>View Tables (bharat_store)</span>
              </button>
              <button
                type="button"
                onClick={onOpenModules}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-indigo)] transition-colors cursor-pointer"
              >
                <FolderOpen className="w-4 h-4 text-[var(--accent-indigo)]" />
                <span>Inspect Module Drawer</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
                What Unlocks Once Modules Are Added
              </span>
              <Layers className="w-4 h-4 text-[var(--accent-indigo)]" />
            </div>

            <div className="space-y-2.5">
              {BLUEPRINT_ITEMS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5"
                >
                  <Icon className="w-4 h-4 text-[var(--accent-teal)] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)]">{title}</div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span>Workspace Status</span>
          <span className="font-mono-code text-[var(--accent-amber)]">Awaiting module import</span>
        </div>
      </section>

      {/* Right Panel: 3D Engine Standby */}
      <section className="relative flex-1 h-full min-w-0 bg-[var(--bg-canvas)] flex items-center justify-center p-8 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />

        <div className="relative z-10 max-w-md w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur-sm p-6 text-center space-y-4 shadow-xl">
          <div className="mx-auto w-12 h-12 rounded-xl border border-[var(--accent-indigo)]/40 bg-[var(--accent-indigo-bg)] flex items-center justify-center text-[var(--accent-indigo)]">
            <Boxes className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              3D Execution Stage on Standby
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Select a module and subtopic query once loaded to visualize table scans, joins,
              aggregations, and sorting in real time.
            </p>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-center gap-1.5">
            {STANDBY_ZONES.map((zone) => (
              <span
                key={zone}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-mono-code text-[var(--text-secondary)]"
              >
                <Cpu className="w-3 h-3 text-[var(--accent-teal)]" />
                {zone}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

interface TraceErrorViewProps {
  problem: ProblemDefinition;
  errorMessage: string;
  onOpenModules: () => void;
}

export function TraceErrorView({ problem, errorMessage, onOpenModules }: TraceErrorViewProps) {
  return (
    <main className="flex-1 flex min-h-0 w-full bg-[var(--bg-canvas)]">
      <section className="w-[42%] min-w-[320px] h-full border-r border-[var(--border-subtle)] p-5 space-y-4 overflow-y-auto">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-mono-code text-[var(--accent-indigo)]">
              #{problem.id}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)]">
              {problem.difficulty}
            </span>
          </div>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">{problem.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {problem.statement}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
          <div className="px-4 py-2 border-b border-[var(--border-subtle)] text-xs uppercase tracking-wider text-[var(--text-secondary)] font-medium">
            SQL Query
          </div>
          <pre className="p-4 font-mono-code text-sm text-[var(--text-primary)] overflow-x-auto leading-relaxed">
            {problem.queryLines.length > 0
              ? problem.queryLines.join('\n')
              : '-- Query lines are missing for this item.'}
          </pre>
        </div>
      </section>

      <section className="flex-1 h-full flex items-center justify-center p-8 bg-[var(--bg-canvas)]">
        <div className="max-w-lg w-full rounded-xl border border-[var(--accent-rose)]/50 bg-[var(--bg-card)] p-6 space-y-4 shadow-lg">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--accent-amber-bg)] text-[var(--accent-amber)] shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Could Not Build Execution Trace
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                This exercise contains a missing table, incomplete step definition, or SQL syntax
                issue that prevented 3D simulation.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-mono-code text-xs text-[var(--accent-rose)] break-words">
            {errorMessage}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onOpenModules}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--accent-teal)] bg-[var(--accent-teal-bg)] text-sm font-medium text-[var(--accent-teal)] cursor-pointer"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Choose Another Question</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
