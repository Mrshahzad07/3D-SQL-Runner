import { useEffect, useMemo, useRef } from 'react';
import { EditorState, StateEffect, StateField } from '@codemirror/state';
import { Decoration, type DecorationSet, EditorView, lineNumbers } from '@codemirror/view';
import { sql, PostgreSQL } from '@codemirror/lang-sql';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import type { ProblemDefinition, ProblemStep } from '../types/problem';
import type { ThemeMode } from '../store/useTheatreStore';

interface QueryEditorProps {
  problem: ProblemDefinition;
  stepIndex: number;
  theme: ThemeMode;
  presenterMode: boolean;
}

interface LineHighlightState {
  active: Set<number>;
  visited: Set<number>;
}

const setLineHighlightsEffect = StateEffect.define<LineHighlightState>();

const lineHighlightsField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    for (const effect of tr.effects) {
      if (effect.is(setLineHighlightsEffect)) {
        const { active, visited } = effect.value;
        const ranges = [];
        for (let lineNum = 1; lineNum <= tr.state.doc.lines; lineNum++) {
          const idx = lineNum - 1;
          const line = tr.state.doc.line(lineNum);
          if (active.has(idx)) {
            ranges.push(Decoration.line({ class: 'cm-sql-active-line' }).range(line.from));
          } else if (visited.has(idx)) {
            ranges.push(Decoration.line({ class: 'cm-sql-done-line' }).range(line.from));
          } else {
            ranges.push(Decoration.line({ class: 'cm-sql-upcoming-line' }).range(line.from));
          }
        }
        return Decoration.set(ranges, true);
      }
    }
    return decorations.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

function buildHighlightStyle(mode: ThemeMode) {
  const isDark = mode === 'dark';
  return HighlightStyle.define([
    { tag: tags.keyword, color: isDark ? '#2DD4BF' : '#0F766E', fontWeight: '600' },
    { tag: tags.operatorKeyword, color: isDark ? '#2DD4BF' : '#0F766E', fontWeight: '600' },
    {
      tag: tags.function(tags.variableName),
      color: isDark ? '#F5C26B' : '#B45309',
      fontWeight: '600',
    },
    { tag: tags.standard(tags.name), color: isDark ? '#F5C26B' : '#B45309', fontWeight: '600' },
    { tag: tags.number, color: isDark ? '#67E8F9' : '#0369A1', fontWeight: '500' },
    { tag: tags.string, color: isDark ? '#F5C26B' : '#B45309' },
    { tag: tags.operator, color: isDark ? '#94A3B8' : '#475569' },
    { tag: tags.punctuation, color: isDark ? '#94A3B8' : '#475569' },
    { tag: tags.propertyName, color: isDark ? '#F1F5F9' : '#0F172A' },
    { tag: tags.variableName, color: isDark ? '#F1F5F9' : '#0F172A' },
    { tag: tags.name, color: isDark ? '#A5B4FC' : '#4F46E5' },
    { tag: tags.typeName, color: isDark ? '#A5B4FC' : '#4F46E5' },
    { tag: tags.comment, color: '#64748B', fontStyle: 'italic' },
  ]);
}

function buildTheme(fontSizePx: number, mode: ThemeMode) {
  const isDark = mode === 'dark';
  return EditorView.theme(
    {
      '&': {
        backgroundColor: isDark ? '#000000' : '#FFFFFF',
        color: isDark ? '#F1F5F9' : '#0F172A',
        fontSize: `${fontSizePx}px`,
        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
        lineHeight: '1.55',
      },
      '.cm-scroller': {
        overflowX: 'auto',
        overflowY: 'visible',
        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      },
      '.cm-content': {
        padding: '10px 0',
        caretColor: 'transparent',
      },
      '.cm-line': {
        padding: '2px 14px 2px 12px',
        borderLeft: '3px solid transparent',
        transition: 'opacity 320ms ease, background-color 280ms ease, border-color 280ms ease',
      },
      '.cm-sql-active-line': {
        backgroundColor: isDark ? 'rgba(45, 212, 191, 0.12)' : 'rgba(15, 118, 110, 0.10)',
        borderLeft: isDark ? '3px solid #2DD4BF' : '3px solid #0F766E',
        opacity: '1',
      },
      '.cm-sql-done-line': {
        opacity: '0.95',
      },
      '.cm-sql-upcoming-line': {
        opacity: '0.55',
      },
      '.cm-gutters': {
        backgroundColor: isDark ? '#000000' : '#F8FAFC',
        color: '#64748B',
        borderRight: isDark ? '1px solid #1E293B' : '1px solid #CBD5E1',
        fontSize: '13px',
        minWidth: '34px',
      },
      '.cm-lineNumbers .cm-gutterElement': {
        padding: '0 8px 0 6px',
      },
      '.cm-activeLineGutter': {
        backgroundColor: 'transparent',
      },
      '&.cm-focused': {
        outline: 'none',
      },
      '.cm-cursor': {
        display: 'none',
      },
    },
    { dark: isDark }
  );
}

function getStepLines(step: ProblemStep | undefined): number[] {
  if (!step) return [];
  if (step.lines && step.lines.length > 0) return step.lines;
  return step.line >= 0 ? [step.line] : [];
}

export function QueryEditor({ problem, stepIndex, theme, presenterMode }: QueryEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);

  const fullDoc = useMemo(() => problem.queryLines.join('\n'), [problem.queryLines]);

  const highlightState = useMemo<LineHighlightState>(() => {
    const active = new Set<number>();
    const visited = new Set<number>();
    const steps = problem.steps ?? [];
    const currentStep = steps[stepIndex];
    const isResultStep = currentStep?.action === 'returnResult';

    for (let i = 0; i < steps.length; i++) {
      const lines = getStepLines(steps[i]);
      if (isResultStep) {
        lines.forEach((ln) => visited.add(ln));
      } else if (i === stepIndex) {
        lines.forEach((ln) => active.add(ln));
      } else if (i < stepIndex) {
        lines.forEach((ln) => visited.add(ln));
      }
    }

    if (isResultStep) {
      problem.queryLines.forEach((_, idx) => visited.add(idx));
    }

    return { active, visited };
  }, [problem, stepIndex]);

  const fontSizePx = presenterMode ? 22 : 20;

  useEffect(() => {
    if (!containerRef.current) return;
    const state = EditorState.create({
      doc: fullDoc,
      extensions: [
        EditorState.readOnly.of(true),
        EditorView.editable.of(false),
        EditorView.lineWrapping,
        lineNumbers(),
        sql({ dialect: PostgreSQL }),
        syntaxHighlighting(buildHighlightStyle(theme)),
        lineHighlightsField,
        buildTheme(fontSizePx, theme),
      ],
    });
    const view = new EditorView({
      state,
      parent: containerRef.current,
    });
    viewRef.current = view;

    view.dispatch({
      effects: setLineHighlightsEffect.of(highlightState),
    });

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontSizePx, theme]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();

    view.dispatch({
      changes:
        currentDoc !== fullDoc ? { from: 0, to: currentDoc.length, insert: fullDoc } : undefined,
      effects: setLineHighlightsEffect.of(highlightState),
    });
  }, [fullDoc, highlightState]);

  const activeClause = (problem.steps ?? [])[stepIndex]?.clause;

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shrink-0">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border-subtle)]">
        <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)] font-medium">
          SQL Query
        </span>
        {activeClause && (
          <span className="text-xs font-mono-code font-semibold text-[var(--accent-teal)]">
            Executing {activeClause}
          </span>
        )}
      </div>
      <div ref={containerRef} className="w-full" />
    </div>
  );
}
