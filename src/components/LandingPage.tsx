import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Boxes,
  CheckCircle2,
  Database,
  Moon,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  Sun,
} from 'lucide-react';
import { BHARAT_STORE_TABLES } from '../data/bharatStore';
import { MODULES, PROBLEMS } from '../problems';
import { getTraceForProblem, type ThemeMode } from '../store/useTheatreStore';
import { LandingHero3D } from '../scene/LandingHero3D';
import { LandingBackground3D } from '../scene/LandingBackground3D';
import { Card3D, type Card3DAccent } from './Card3D';
import { SqlVisual3D, type Visual3DVariant } from './SqlVisual3D';

interface LandingPageProps {
  theme: ThemeMode;
  completedIds: number[];
  onToggleTheme: () => void;
  onLaunchWorkspace: (problemId?: number) => void;
}

interface DemoSpec {
  key: 'create' | 'join' | 'groupby' | 'window';
  label: string;
  tag: string;
  problemId: number;
  caption: string;
}

const DEMO_SPECS: DemoSpec[] = [
  {
    key: 'groupby',
    label: 'GROUP BY + JOIN',
    tag: 'Hash Buckets',
    problemId: 74,
    caption: 'Watch rows join, route into hash buckets, and collapse into aggregated INR revenue.',
  },
  {
    key: 'create',
    label: 'CREATE TABLE',
    tag: 'DDL Schema',
    problemId: 1,
    caption: 'Watch attributes, SQL types, and constraints build a table column-by-column in 3D.',
  },
  {
    key: 'join',
    label: 'INNER JOIN',
    tag: 'Key Bridges',
    problemId: 71,
    caption: 'See two 3D tables pair matching Foreign Keys across glowing Bezier connectors.',
  },
  {
    key: 'window',
    label: 'WINDOW RANK',
    tag: 'Analytics',
    problemId: 111,
    caption: 'Compare ROW_NUMBER(), RANK(), and DENSE_RANK() side-by-side across salary ties.',
  },
];

type LandingSectionId = 'preview' | 'importance' | 'features' | 'curriculum';

const NAV_ITEMS: { id: LandingSectionId; label: string }[] = [
  { id: 'preview', label: '3D Preview' },
  { id: 'importance', label: 'Why It Matters' },
  { id: 'features', label: 'Features' },
  { id: 'curriculum', label: `Curriculum (${PROBLEMS.length}q)` },
];

const IMPORTANCE_CARDS: {
  visual: Visual3DVariant;
  accentKey: Card3DAccent;
  title: string;
  desc: string;
  badge: string;
}[] = [
  {
    visual: 'execution-pipeline',
    accentKey: 'teal',
    badge: 'Clause Pipeline',
    title: 'Master Logical Execution Order',
    desc: 'Stop reading queries backwards. Watch FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, and LIMIT execute in true database engine order.',
  },
  {
    visual: 'join-bridges',
    accentKey: 'indigo',
    badge: 'Key Bridges & NULLs',
    title: 'Spot NULL, Join Fan-Out & Tie Bugs',
    desc: 'See why LEFT JOIN introduces NULL cells, why pre-aggregating prevents duplicate sums, and how RANK differs from DENSE_RANK in real time.',
  },
  {
    visual: 'db-cylinder',
    accentKey: 'cyan',
    badge: '7 Linked Tables',
    title: 'Complete Practice Database Included',
    desc: 'Every query runs against 7 realistic bharat_store tables with Indian & international staff, nested hierarchies, self-joins, and dirty lead strings.',
  },
  {
    visual: 'study-gem',
    accentKey: 'amber',
    badge: 'No-Spoiler Mode',
    title: 'Designed for Self-Study & Interviews',
    desc: 'Includes verified SQL answers, plain-English explanations, no-spoiler execution reveals, and celebratory milestones as you clear subtopics.',
  },
];

const FEATURE_CARDS: {
  visual: Visual3DVariant;
  accentKey: Card3DAccent;
  tag: string;
  title: string;
  desc: string;
}[] = [
  {
    visual: 'cube-matrix',
    accentKey: 'teal',
    tag: 'Three.js Engine',
    title: 'Live 3D Step Execution',
    desc: 'Every query decomposes into disk scans, buffer filters, hash buckets, sort arcs, and result emission in Three.js.',
  },
  {
    visual: 'crud-blocks',
    accentKey: 'indigo',
    tag: 'Schema & Mutate',
    title: 'Attribute-by-Attribute CRUD & DDL',
    desc: 'Watch CREATE TABLE add attributes one-by-one, INSERT glide new rows onto tables, UPDATE mutate cells, and TRUNCATE clear pages.',
  },
  {
    visual: 'filter-sieve',
    accentKey: 'cyan',
    tag: 'Guided Recall',
    title: 'No-Spoiler Execution Tracker',
    desc: 'Clauses stay hidden at Step 0 so you can quiz yourself or explain to learners before revealing what runs next.',
  },
  {
    visual: 'pan-stage',
    accentKey: 'teal',
    tag: 'Full Viewport',
    title: 'Draggable Result Dock & 3D Pan',
    desc: 'Scroll left/right across wide 3D tables, inspect every column in View Tables, and drag the Final Result Set up for full tables.',
  },
  {
    visual: 'celebration-trophy',
    accentKey: 'amber',
    tag: 'Milestones',
    title: 'Subtopic & Module Celebrations',
    desc: 'Earn celebratory flares when you finish all queries in a subtopic or module and advance seamlessly to the next stage.',
  },
  {
    visual: 'theme-prism',
    accentKey: 'indigo',
    tag: 'Dual Shaders',
    title: 'Light & Dark Studio Themes',
    desc: 'High-contrast Light Mode and neon-accented Dark Mode tuned for both crisp reading and live classroom presentations.',
  },
];

const MODULE_3D_SPECS: { visual: Visual3DVariant; accent: Card3DAccent }[] = [
  { visual: 'crud-blocks', accent: 'teal' },
  { visual: 'execution-pipeline', accent: 'indigo' },
  { visual: 'filter-sieve', accent: 'cyan' },
  { visual: 'hash-buckets', accent: 'amber' },
  { visual: 'join-bridges', accent: 'teal' },
  { visual: 'subquery-nested', accent: 'indigo' },
  { visual: 'window-tiers', accent: 'amber' },
  { visual: 'data-scrub', accent: 'cyan' },
];

export function LandingPage({
  theme,
  completedIds,
  onToggleTheme,
  onLaunchWorkspace,
}: LandingPageProps) {
  const [activeDemoIdx, setActiveDemoIdx] = useState(0);
  const [demoStep, setDemoStep] = useState(0);
  const [demoAutoPlay, setDemoAutoPlay] = useState(true);
  const [activeSection, setActiveSection] = useState<LandingSectionId>('preview');
  const isManualScrollingRef = useRef(false);
  const scrollUnlockTimerRef = useRef<number | null>(null);

  const activeDemo = DEMO_SPECS[activeDemoIdx];
  const demoTrace = useMemo(() => getTraceForProblem(activeDemo.problemId), [activeDemo.problemId]);
  const totalDemoSteps = demoTrace?.frames.length ?? 1;
  const clampedDemoStep = Math.max(0, Math.min(demoStep, totalDemoSteps - 1));
  const currentFrame = demoTrace?.frames[clampedDemoStep] ?? null;
  const prevDemoFrame = clampedDemoStep > 0 ? demoTrace?.frames[clampedDemoStep - 1] : undefined;

  useEffect(() => {
    if (!demoAutoPlay || totalDemoSteps <= 1) return;
    const timer = window.setInterval(() => {
      setDemoStep((prev) => (prev + 1 >= totalDemoSteps ? 0 : prev + 1));
    }, 2200);
    return () => window.clearInterval(timer);
  }, [demoAutoPlay, totalDemoSteps, activeDemoIdx]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScrollingRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id as LandingSectionId;
            setActiveSection((prev) => (prev === id ? prev : id));
          }
        }
      },
      {
        rootMargin: '-28% 0px -56% 0px',
        threshold: 0.01,
      }
    );

    for (const item of NAV_ITEMS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => {
      observer.disconnect();
      if (scrollUnlockTimerRef.current !== null) {
        window.clearTimeout(scrollUnlockTimerRef.current);
      }
    };
  }, []);

  const handleSelectNav = (id: LandingSectionId) => {
    setActiveSection(id);
    isManualScrollingRef.current = true;
    if (scrollUnlockTimerRef.current !== null) {
      window.clearTimeout(scrollUnlockTimerRef.current);
    }
    scrollUnlockTimerRef.current = window.setTimeout(() => {
      isManualScrollingRef.current = false;
      scrollUnlockTimerRef.current = null;
    }, 800);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const totalSubtopics = useMemo(() => MODULES.reduce((acc, m) => acc + m.subtopics.length, 0), []);
  const totalTableRows = useMemo(
    () => BHARAT_STORE_TABLES.reduce((acc, t) => acc + t.data.rows.length, 0),
    []
  );
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const firstProblemId = PROBLEMS[0]?.id;

  return (
    <div className="relative min-h-screen w-full text-[var(--text-primary)] overflow-x-clip">
      {/* Live Animated 3D Spatial Background */}
      <LandingBackground3D theme={theme} />

      <div className="relative z-10">
        {/* Fixed Top Glass Navbar */}
        <header
          style={{ backgroundColor: 'var(--landing-nav-bg)' }}
          className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--border-subtle)] backdrop-blur-md"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--accent-teal-bg)] border border-[var(--accent-teal)]/50 flex items-center justify-center text-[var(--accent-teal)]">
                <Boxes className="w-4 h-4" />
              </div>
              <div>
                <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                  SQL Theatre
                </span>
                <span className="hidden sm:inline-block ml-2 px-2 py-0.5 rounded-md border border-[var(--accent-indigo)]/40 bg-[var(--accent-indigo-bg)] text-[10px] font-mono-code font-semibold text-[var(--accent-indigo)]">
                  3D QUERY ENGINE
                </span>
              </div>
            </div>

            <nav
              aria-label="Landing Sections"
              style={{
                backgroundColor: 'var(--landing-card-bg)',
                borderColor: 'var(--landing-card-border)',
              }}
              className="hidden md:flex items-center gap-1 p-1 rounded-2xl border shadow-sm"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`relative px-3.5 py-1.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="landing-nav-active-box"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                          mass: 0.78,
                        }}
                        className="absolute inset-0 rounded-xl border border-[var(--accent-teal)]/65 bg-gradient-to-b from-[var(--accent-teal)]/22 via-[var(--accent-teal)]/12 to-[var(--accent-indigo)]/16 shadow-[0_0_20px_rgba(45,212,191,0.28),inset_0_1px_0_rgba(255,255,255,0.25)]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-transparent via-[var(--accent-teal)] to-transparent"
                        />
                      </motion.span>
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleTheme}
                title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
                className="p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-teal)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-[var(--accent-amber)]" />
                ) : (
                  <Moon className="w-4 h-4 text-[var(--accent-indigo)]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onLaunchWorkspace(firstProblemId)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-teal)] text-slate-950 text-sm font-semibold hover:opacity-90 transition-all shadow-md cursor-pointer"
              >
                <span>Launch 3D Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Hero + Live 3D Interactive Showcase */}
        <section
          id="preview"
          className="relative pt-24 pb-14 sm:pt-28 sm:pb-20 px-4 sm:px-6 scroll-mt-16"
        >
          {/* Ambient 3D Hero Oval Spotlight (no blur pass for silky scrolling) */}
          <div
            aria-hidden="true"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(ellipse 68% 48% at 50% 24%, rgba(45, 212, 191, 0.16), rgba(139, 140, 246, 0.1) 48%, transparent 76%)'
                  : 'radial-gradient(ellipse 70% 50% at 50% 24%, rgba(13, 148, 136, 0.2), rgba(79, 70, 229, 0.14) 50%, transparent 78%)',
            }}
            className="pointer-events-none absolute inset-x-0 top-10 h-[440px] -z-10"
          />
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-center max-w-3xl mx-auto mb-10"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[var(--accent-teal)]/45 bg-[var(--accent-teal-bg)] text-xs font-mono-code font-semibold text-[var(--accent-teal)] mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>INTERACTIVE 3D SQL STUDIO · MOVE CURSOR OR CLICK TO PLAY WITH SCENE</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.15] mb-4">
                Don&apos;t Just Read SQL —{' '}
                <span className="text-[var(--accent-teal)]">Watch Every Clause Execute in 3D</span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed mb-7">
                Step through{' '}
                <strong className="text-[var(--text-primary)]">{PROBLEMS.length}</strong> verified
                SQL interview queries across{' '}
                <strong className="text-[var(--text-primary)]">{MODULES.length} modules</strong> and{' '}
                <strong className="text-[var(--text-primary)]">{totalSubtopics} subtopics</strong>.
                See tables created attribute-by-attribute, rows joined with key bridges, hash
                buckets collapsing groups, and window ranks sorting live in 3D.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => onLaunchWorkspace(firstProblemId)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent-teal)] text-slate-950 font-bold text-base shadow-lg cursor-pointer"
                >
                  <span>Start Practicing Free</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.a
                  whileHover={{ scale: 1.03, y: -2 }}
                  href="#curriculum"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-indigo)] text-[var(--text-primary)] font-semibold text-base transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[var(--accent-indigo)]" />
                  <span>Browse All {MODULES.length} Modules</span>
                </motion.a>
              </div>
            </motion.div>

            {/* Dynamic 3D Metrics Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-10">
              {(
                [
                  {
                    label: 'Curriculum Modules',
                    value: `${MODULES.length}`,
                    sub: 'Foundations to Data Cleaning',
                    color: 'text-[var(--accent-teal)]',
                    accent: 'teal',
                    visual: 'modules-stack',
                  },
                  {
                    label: 'Interview Queries',
                    value: `${PROBLEMS.length}`,
                    sub: `${totalSubtopics} structured subtopics`,
                    color: 'text-[var(--accent-indigo)]',
                    accent: 'indigo',
                    visual: 'cube-matrix',
                  },
                  {
                    label: 'Practice Tables',
                    value: `${BHARAT_STORE_TABLES.length}`,
                    sub: `${totalTableRows} INR rows · PK/FK linked`,
                    color: 'text-[var(--accent-cyan)]',
                    accent: 'cyan',
                    visual: 'db-cylinder',
                  },
                  {
                    label: 'Execution Visuals',
                    value: '3D + Live',
                    sub: 'DDL, CRUD, Joins, Windows',
                    color: 'text-[var(--accent-amber)]',
                    accent: 'amber',
                    visual: 'study-gem',
                  },
                ] as const
              ).map((stat, idx) => (
                <Card3D
                  key={stat.label}
                  accent={stat.accent}
                  delay={0.07 * idx}
                  className="px-4 py-4 sm:px-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div
                        className={`text-2xl sm:text-3xl font-extrabold font-mono-code ${stat.color}`}
                      >
                        {stat.value}
                      </div>
                      <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                        {stat.label}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">{stat.sub}</div>
                    </div>
                    <SqlVisual3D variant={stat.visual} accent={stat.accent} size="sm" />
                  </div>
                </Card3D>
              ))}
            </div>

            {/* Interactive Live 3D Dummy Preview Console */}
            <div
              style={{
                backgroundColor: 'var(--landing-card-bg)',
                borderColor: 'var(--landing-card-border)',
                boxShadow: 'var(--landing-card-shadow)',
              }}
              className="relative rounded-3xl border overflow-hidden"
            >
              {/* Console Bar */}
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono-code uppercase tracking-wider text-[var(--text-secondary)] font-semibold mr-1">
                    Live 3D Preview:
                  </span>
                  {DEMO_SPECS.map((spec, idx) => {
                    const active = idx === activeDemoIdx;
                    return (
                      <button
                        key={spec.key}
                        type="button"
                        onClick={() => {
                          setActiveDemoIdx(idx);
                          setDemoStep(0);
                        }}
                        className={`px-3 py-1 rounded-lg border text-xs font-mono-code font-medium transition-all cursor-pointer ${
                          active
                            ? 'border-[var(--accent-teal)] bg-[var(--accent-teal-bg)] text-[var(--accent-teal)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-indigo)]/50'
                        }`}
                      >
                        {spec.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDemoAutoPlay((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-teal)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                  >
                    {demoAutoPlay ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                        <span>Pause Demo</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-[var(--accent-teal)]" />
                        <span>Auto Play</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDemoAutoPlay(false);
                      setDemoStep((prev) => (prev + 1 >= totalDemoSteps ? 0 : prev + 1));
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-teal)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                  >
                    <span>Next Step</span>
                    <SkipForward className="w-3.5 h-3.5 text-[var(--accent-teal)]" />
                  </button>
                </div>
              </div>

              {/* Split Live Code + Live 3D Stage */}
              <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr]">
                {/* Left Preview SQL & Step State */}
                <div className="p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] flex flex-col justify-between gap-4 bg-[var(--bg-canvas)]/50">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-[var(--accent-indigo-bg)] border border-[var(--accent-indigo)]/35 text-[11px] font-mono-code font-semibold text-[var(--accent-indigo)]">
                        {activeDemo.tag}
                      </span>
                      <span className="text-xs font-mono-code text-[var(--accent-cyan)] font-medium">
                        Step {clampedDemoStep + 1} / {totalDemoSteps}
                      </span>
                    </div>

                    <p className="text-sm text-[var(--text-secondary)] leading-snug">
                      {activeDemo.caption}
                    </p>

                    {/* Highlighted SQL Lines Preview */}
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 font-mono-code text-xs overflow-x-auto space-y-0.5">
                      {demoTrace?.problem.queryLines.map((ln, lIdx) => {
                        const activeLines = currentFrame?.step.lines ?? [currentFrame?.step.line];
                        const isActive = activeLines.includes(lIdx);
                        return (
                          <div
                            key={lIdx}
                            className={`px-2 py-0.5 rounded transition-colors whitespace-pre ${
                              isActive
                                ? 'bg-[var(--accent-teal-bg)] text-[var(--accent-teal)] font-semibold border-l-2 border-[var(--accent-teal)]'
                                : 'text-[var(--text-primary)] opacity-85'
                            }`}
                          >
                            {ln}
                          </div>
                        );
                      })}
                    </div>

                    {/* Live Step Operator & Explanation */}
                    {currentFrame && (
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 space-y-1">
                        <div className="flex items-center justify-between text-xs font-mono-code">
                          <span className="font-semibold text-[var(--accent-amber)]">
                            {currentFrame.step.operator}
                          </span>
                          <span className="text-[var(--accent-cyan)]">
                            {currentFrame.rowsIn} → {currentFrame.rowsOut} rows
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                          {currentFrame.step.explain}
                        </p>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onLaunchWorkspace(activeDemo.problemId)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--accent-teal)]/60 bg-[var(--accent-teal-bg)] hover:bg-[var(--accent-teal)] hover:text-slate-950 text-[var(--accent-teal)] text-xs font-semibold transition-all cursor-pointer"
                  >
                    <span>Open Query #{activeDemo.problemId} in Full 3D Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Right Live Three.js 3D Preview */}
                <div className="relative h-[380px] sm:h-[440px] w-full bg-[var(--bg-elevated)]/45">
                  {currentFrame && (
                    <LandingHero3D
                      problemId={activeDemo.problemId}
                      frame={currentFrame}
                      prevFrame={prevDemoFrame}
                      theme={theme}
                    />
                  )}
                  <div className="pointer-events-none absolute bottom-3 right-3 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-overlay)] text-[11px] font-mono-code text-[var(--text-secondary)]">
                    Move cursor or drag to orbit live 3D model
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Importance Section */}
        <section
          id="importance"
          style={{ backgroundColor: 'var(--landing-section-band)' }}
          className="py-14 px-4 sm:px-6 border-t border-[var(--border-subtle)]/70 scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent-indigo)] font-semibold">
                Why SQL Theatre Matters
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1.5 mb-2">
                Build True Mental Models for SQL Interviews
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                Traditional SQL sheets only show text queries and static answers. SQL Theatre
                exposes every intermediate memory state visually in 3D.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {IMPORTANCE_CARDS.map((card, i) => (
                <Card3D key={card.title} accent={card.accentKey} delay={i * 0.06} className="p-6">
                  <div className="flex items-start gap-4 sm:gap-5">
                    <SqlVisual3D variant={card.visual} accent={card.accentKey} size="md" />
                    <div className="min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[10px] font-mono-code font-semibold uppercase tracking-wider text-[var(--accent-teal)] mb-2">
                        {card.badge}
                      </span>
                      <h3 className="text-base font-bold text-[var(--text-primary)] mb-1.5 group-hover:text-[var(--accent-teal)] transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                </Card3D>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities & Features Grid */}
        <section
          id="features"
          className="py-14 px-4 sm:px-6 border-t border-[var(--border-subtle)] scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent-teal)] font-semibold">
                Platform Capabilities
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1.5 mb-2">
                Everything Built Into the 3D Workspace
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                Crafted for interactive step-by-step discovery, teaching demos, and deep schema
                debugging.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURE_CARDS.map((feat, i) => (
                <Card3D
                  key={feat.title}
                  accent={feat.accentKey}
                  delay={i * 0.05}
                  className="p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <SqlVisual3D variant={feat.visual} accent={feat.accentKey} size="md" />
                    <span className="px-2.5 py-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[10px] font-mono-code font-semibold uppercase tracking-wider text-[var(--text-secondary)] group-hover:text-[var(--accent-teal)] group-hover:border-[var(--accent-teal)]/50 transition-colors">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--text-primary)] mb-1.5 group-hover:text-[var(--accent-teal)] transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {feat.desc}
                  </p>
                </Card3D>
              ))}
            </div>
          </div>
        </section>

        {/* Complete 8-Module Curriculum Breakdown */}
        <section
          id="curriculum"
          style={{ backgroundColor: 'var(--landing-section-band)' }}
          className="py-14 px-4 sm:px-6 border-t border-[var(--border-subtle)]/70 scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent-amber)] font-semibold">
                  Complete Structured Syllabus
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1">
                  {MODULES.length} Modules · {totalSubtopics} Subtopics · {PROBLEMS.length} Queries
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onLaunchWorkspace(firstProblemId)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--accent-teal)] bg-[var(--accent-teal-bg)] text-[var(--accent-teal)] text-sm font-semibold hover:bg-[var(--accent-teal)] hover:text-slate-950 transition-all cursor-pointer"
              >
                <span>Open Full Curriculum</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {MODULES.map((mod, idx) => {
                const allModProblems = mod.subtopics.flatMap((s) => s.problems);
                const qCount = allModProblems.length;
                const solvedCount = allModProblems.filter((p) => completedSet.has(p.id)).length;
                const firstId = allModProblems[0]?.id;
                const spec3D = MODULE_3D_SPECS[idx % MODULE_3D_SPECS.length];

                return (
                  <Card3D
                    key={mod.id}
                    accent={spec3D.accent}
                    delay={(idx % 4) * 0.05}
                    onClick={() => onLaunchWorkspace(firstId)}
                    className="p-5 sm:p-6"
                  >
                    <div className="h-full flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-md bg-[var(--accent-indigo-bg)] border border-[var(--accent-indigo)]/35 text-xs font-mono-code font-semibold text-[var(--accent-indigo)]">
                              {mod.subtopics.length} subtopics · {qCount} queries
                            </span>
                            {solvedCount > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-teal-bg)] text-[11px] font-mono-code font-semibold text-[var(--accent-teal)]">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>
                                  {solvedCount}/{qCount} done
                                </span>
                              </span>
                            )}
                          </div>
                          <SqlVisual3D variant={spec3D.visual} accent={spec3D.accent} size="sm" />
                        </div>

                        <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-teal)] transition-colors mb-1.5">
                          {mod.title}
                        </h3>

                        {mod.description && (
                          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2 mb-3">
                            {mod.description}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1.5">
                          {mod.subtopics.map((sub) => (
                            <span
                              key={sub.id}
                              className="px-2 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] text-[var(--text-secondary)]"
                            >
                              {sub.title}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-[var(--border-subtle)]/70 flex items-center justify-between text-xs font-semibold text-[var(--accent-teal)]">
                        <span>Explore &amp; Execute in 3D</span>
                        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Card3D>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA + Structured Site Footer */}
        <footer
          style={{
            backgroundColor: 'var(--landing-nav-bg)',
            borderColor: 'var(--landing-card-border)',
          }}
          className="relative border-t pt-14 pb-10 px-4 sm:px-6 overflow-hidden"
        >
          {/* Ambient Footer Oval Glow */}
          <div
            aria-hidden="true"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(ellipse 68% 54% at 50% 0%, rgba(45, 212, 191, 0.14), rgba(139, 140, 246, 0.08) 52%, transparent 78%)'
                  : 'radial-gradient(ellipse 68% 54% at 50% 0%, rgba(13, 148, 136, 0.16), rgba(79, 70, 229, 0.1) 52%, transparent 78%)',
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-72"
          />

          <div className="relative max-w-7xl mx-auto space-y-12">
            {/* Top 3D CTA Banner */}
            <div
              style={{
                backgroundColor: 'var(--landing-card-bg)',
                borderColor: 'var(--landing-card-border)',
                boxShadow: 'var(--landing-card-shadow)',
              }}
              className="relative rounded-3xl border p-7 sm:p-10 text-center overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[var(--accent-teal)] to-transparent opacity-85"
              />
              <div className="max-w-3xl mx-auto space-y-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--accent-teal)]/40 bg-[var(--accent-teal-bg)] text-[11px] font-mono-code font-semibold uppercase tracking-wider text-[var(--accent-teal)]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Full 3D SQL Execution Studio</span>
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
                  Ready to Run Every Query in 3D?
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                  {MODULES.length} Modules · {totalSubtopics} Subtopics · {PROBLEMS.length} Verified
                  Queries · {BHARAT_STORE_TABLES.length} Practice Tables ({totalTableRows} INR
                  Records)
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onLaunchWorkspace(firstProblemId)}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[var(--accent-teal)] text-slate-950 font-bold text-base shadow-lg hover:-translate-y-0.5 hover:opacity-95 transition-all cursor-pointer"
                  >
                    <span>Enter SQL Theatre 3D Studio</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectNav('preview')}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent-indigo)] text-[var(--text-primary)] text-sm font-semibold transition-all cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4 text-[var(--accent-indigo)]" />
                    <span>Back to Top</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Structured 4-Column Footer Navigation & Curriculum Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-2">
              {/* Column 1: Brand Summary */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--accent-teal-bg)] border border-[var(--accent-teal)]/50 flex items-center justify-center text-[var(--accent-teal)]">
                    <Boxes className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                      SQL Theatre
                    </div>
                    <div className="text-[10px] font-mono-code font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
                      3D Query Engine
                    </div>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  Interactive 3D SQL engine visualizer showing logical clause execution order, DDL
                  table building, CRUD mutations, joins, and window rankings live.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[11px] font-mono-code text-[var(--accent-cyan)]">
                    <Database className="w-3 h-3" />
                    <span>bharat_store DB</span>
                  </span>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-teal)] text-[11px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="w-3 h-3 text-[var(--accent-amber)]" />
                        <span>Light Mode</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3 h-3 text-[var(--accent-indigo)]" />
                        <span>Dark Mode</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Column 2: Sections Navigation */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono-code font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Explore Page
                </h3>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectNav(item.id)}
                        className="hover:text-[var(--accent-teal)] transition-colors cursor-pointer text-left"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={() => onLaunchWorkspace(firstProblemId)}
                      className="inline-flex items-center gap-1.5 text-[var(--accent-teal)] font-semibold hover:underline cursor-pointer"
                    >
                      <span>Open 3D Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 3: Modules 1-4 */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono-code font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Core SQL Modules
                </h3>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {MODULES.slice(0, 4).map((mod) => {
                    const firstId = mod.subtopics[0]?.problems[0]?.id;
                    return (
                      <li key={mod.id}>
                        <button
                          type="button"
                          onClick={() => onLaunchWorkspace(firstId)}
                          className="hover:text-[var(--accent-teal)] transition-colors cursor-pointer text-left line-clamp-1"
                        >
                          {mod.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Column 4: Modules 5-8 */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono-code font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Advanced SQL Modules
                </h3>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {MODULES.slice(4, 8).map((mod) => {
                    const firstId = mod.subtopics[0]?.problems[0]?.id;
                    return (
                      <li key={mod.id}>
                        <button
                          type="button"
                          onClick={() => onLaunchWorkspace(firstId)}
                          className="hover:text-[var(--accent-teal)] transition-colors cursor-pointer text-left line-clamp-1"
                        >
                          {mod.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Bottom Copyright & Controls Bar */}
            <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-2 text-center sm:text-left">
                <span className="font-semibold text-[var(--text-primary)]">
                  © {new Date().getFullYear()} SQL Theatre
                </span>
                <span>·</span>
                <span>Interactive 3D SQL Execution &amp; Interview Practice Platform</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono-code text-[11px]">
                <span className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--accent-teal)]">
                  Move cursor or click to interact with 3D scene
                </span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
