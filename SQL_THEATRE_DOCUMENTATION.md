# SQL Theatre — Complete Architecture, Tech Stack & Interactive 3D Documentation

**SQL Theatre** is a client-only, interactive 3D SQL execution visualizer and interview practice studio. It features an interactive 3D spatial landing experience and a split-screen 3D SQL execution workspace running a real in-browser SQL parser, expression evaluator, step builder, and trace engine across the **7-table `bharat_store`** database (**8 Modules · 29 Subtopics · 145 Verified Queries**).

Instead of displaying static SQL slides, SQL Theatre dynamically computes every intermediate step in **logical execution order** (`FROM` → `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`, as well as DDL `CREATE TABLE` attribute-by-attribute schema construction and DML `INSERT` / `UPDATE` / `DELETE` / `TRUNCATE` mutations) and animates every 3D row, column slab, join bridge, and hash bucket live in WebGL.

---

## 1. How the Working Model Operates

Every state inside the 3D Workspace is a **pure deterministic function of `(problemId, stepIndex)`**:

```text
  Curriculum Modules (src/problems/module1.ts .. module8.ts)
  + bharat_store Schema & Data (src/data/bharatStore.ts)
        │
        ▼  (parsed, step-built, & traced on startup by traceEngine.ts + stepBuilder.ts)
  ProblemExecutionTrace { frames: StepTraceFrame[], finalResult, matchesExpected }
        │
        ▼  (selected by Zustand store: viewMode, problemId, stepIndex, theme, panX)
  Current View / StepTraceFrame
        │
        ├──► LANDING PAGE (viewMode === 'landing')
        │      • LandingBackground3D: cursor-playable Three.js cosmos, particles & nodes
        │      • Fixed Glass Navbar with spring sliding active-section indicator box
        │      • Hero + LandingHero3D live 4-query interactive preview console
        │      • 22 interactive Card3D tilt cards + SqlVisual3D miniature 3D models & Oval halos
        │      • Structured 4-column CTA & curriculum site Footer
        │
        └──► 3D WORKSPACE (viewMode === 'workspace')
               ├── LEFT PANEL (React + CodeMirror 6 + Tailwind)
               │     • Exercise card + Read-only SQL query (multi-line active highlight)
               │     • Plain-English step explanation + No-Spoiler ExecutionOrderTracker
               │     • Step Dots + Answer & Why It Works + Prev/Next Question buttons
               └── RIGHT PANEL (R3F Canvas + Three.js + GSAP + Framer Motion)
                     • computeSceneLayout(frame) -> positions, column widths, SceneBounds
                     • SlabHeader3D & SqlRow3D (keyed by stable IDs for fluid GSAP glides)
                     • CameraController (aspect-aware framing + horizontal panX control)
                     • InternalsOverlay, draggable ResultDock, DatabaseTablesModal,
                       ProblemDrawer, & CompletionCelebrationModal
```

### Why Stable Row & Column Keys Matter
When `WHERE` filters out rows, `CREATE TABLE` adds columns one-by-one, or `ORDER BY` swaps row order, React keys every 3D row (`<SqlRow3D key={target.id} />`) by its persistent **`row.id`** (`t0_r0`, `t0_r0__t1_r0`, `grp_["Engineering"]`) and column headers (`AnimatedColHeader`, `AnimatedSchemaCard`) by column name. Because mounted 3D groups remain in the scene across steps while only target coordinates, widths, and opacities update, GSAP (`useGSAP`) glides the exact same 3D objects smoothly into their new slots rather than popping or recreating meshes.

---

## 2. Complete Technology Stack

### Core Application & Build Tooling
| Package | Version | Purpose in This Project |
|---|---|---|
| `react` / `react-dom` | `^19.3.1` | Core UI runtime matched cleanly to `@react-three/fiber` v9 (`>=19 <19.4`). |
| `typescript` | `^5.9.3` | Strict static typing across SQL ASTs, trace frames, store actions, and 3D props. |
| `vite` | `^8.4.1` | High-speed dev server and production bundler with `@vitejs/plugin-react ^6.3.1`. |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` | Theme-variable CSS styling across Light Mode and Dark Mode viewports. |

### 3D Rendering, Postprocessing & Motion Stack
| Package | Version | Purpose in This Project |
|---|---|---|
| `three` / `@types/three` | `^0.187.0` | Low-level WebGL geometries, PBR materials, lights, ACES Filmic tone mapping, and shared edge outlines. |
| `@react-three/fiber` | `^9.8.2` | Declarative React renderer for WebGL canvases (`LandingBackground3D`, `LandingHero3D`, `SqlTheatreCanvas`). |
| `@react-three/drei` | `^10.7.9` | Chamfered `<RoundedBox>`, crisp SDF `<Text>`, join `<Line>` arcs, `<OrbitControls>`, and `<Html>` overlays. |
| `@react-three/postprocessing` / `postprocessing` | `^3.2.2` / `^6.39.6` | Workspace Dark Mode subtle `<Bloom intensity={0.25} luminanceThreshold={0.8} mipmapBlur />`. |
| `gsap` / `@gsap/react` | `^3.15.1` / `^2.1.2` | `useGSAP()` transitions for disk rises, DDL schema/column growth, filter sweeps, Z-arc sorts, and camera auto-framing. |
| `framer-motion` | `^14.14.0` | Sliding navbar indicator (`layoutId`), modal/drawer animations, draggable `ResultDock`, and celebratory flare bursts. |

### Editor, State, Fonts & Quality Tooling
| Package | Version | Purpose in This Project |
|---|---|---|
| `zustand` | `^5.1.0` | Global store (`useTheatreStore`) persisting `theme`, `completedProblemIds`, playback controls, `panX`, and modal state. |
| `@codemirror/*` / `@lezer/highlight` | `6.x` / `1.2.1` | Read-only PostgreSQL CodeMirror viewer (`QueryEditor.tsx`) with theme-aware Light/Dark highlighting. |
| `lucide-react` | `^1.87.0` | UI icons for TopBar controls, schema PK/FK badges, modals, and landing sections. |
| `@fontsource/inter` & `@fontsource/jetbrains-mono` | `^5.2.8` | Offline fonts (bundled `.woff` also passed into WebGL `<Text>` for sharp SDF labels). |
| `vitest` / `eslint` / `prettier` | `5.1.2` / `9.39` / `3.8.1` | 148 automated Vitest tests, React 19 hooks linting, and consistent Prettier formatting. |

---

## 3. Repository Structure & Complete File Map

```text
3d-sql-runner/
├── README.md                              # Concise project overview, quickstart & curriculum table
├── SQL_THEATRE_DOCUMENTATION.md           # Full technical architecture & manual
├── SQL_THEATRE_DOCUMENTATION.pdf          # Printable PDF documentation generated from this manual
├── index.html                             # Root HTML mount
├── package.json                           # Scripts (dev, build, lint, format, test) & dependencies
├── tsconfig.json / vite.config.ts         # TypeScript & Vite + Tailwind v4 configuration
├── eslint.config.js / .prettierrc         # ESLint 9 + React Hooks + Prettier formatting rules
└── src/
    ├── main.tsx                           # React 19 entry point
    ├── index.css                          # Dark/Light CSS tokens, 3D keyframes & scroll behavior
    ├── App.tsx                            # Landing/Workspace router, hotkeys, split-pane layout
    ├── types/
    │   └── problem.ts                     # Schema contracts (SqlClause, StepAction, TraceRow, StepTraceFrame)
    ├── utils/
    │   ├── curriculumProgression.ts       # Next/prev question, subtopic & module boundary calculator
    │   └── motion.ts                      # prefersReducedMotion() helper
    ├── data/
    │   └── bharatStore.ts                 # 7 relational tables (81 rows), PK/FK metadata & types
    ├── problems/
    │   ├── index.ts                       # Aggregates MODULES (8) & PROBLEMS (145) + getProblemById()
    │   └── module1.ts .. module8.ts       # 8 modules · 29 subtopics · 145 interview exercises
    ├── engine/
    │   ├── sqlParser.ts                   # Tokenizer & recursive-descent AST parser (SELECT/DDL/CRUD)
    │   ├── sqlEvaluator.ts                # NULL-safe evaluator, aggregates, windows, string ops & sort
    │   ├── stepBuilder.ts                 # Auto-generates execution steps & clause line mappings
    │   ├── traceEngine.ts                 # Executes queries step-by-step & verifies expected results
    │   └── traceEngine.test.ts            # 148 Vitest checks covering bharat_store & all 145 queries
    ├── store/
    │   └── useTheatreStore.ts             # Zustand store + TRACES_BY_ID startup cache + localStorage
    ├── components/
    │   ├── LandingPage.tsx                # 3D landing experience, shifting navbar, demo & 4-col footer
    │   ├── Card3D.tsx                     # GPU tilt cards with cursor Oval spotlights & top bevels
    │   ├── SqlVisual3D.tsx                # 15 sculpted CSS-3D SQL models over orbital Oval halos
    │   ├── TopBar.tsx                     # Workspace bar: View Modules, View Tables, Stepper & Themes
    │   ├── ProblemDrawer.tsx              # Scrollable 8-module / 29-subtopic / 145-question drawer
    │   ├── DatabaseTablesModal.tsx        # bharat_store explorer with PK/FK pills & visible columns
    │   ├── LeftPanel.tsx                  # Query card, QueryEditor, tracker, answer & Next/Prev controls
    │   ├── QueryEditor.tsx                # Read-only CodeMirror 6 SQL viewer with line state highlights
    │   ├── ExecutionOrderTracker.tsx      # No-spoiler clause pipeline revealing step-by-step
    │   ├── InternalsOverlay.tsx           # Memory region HUD (disk/buf/hash/sort/tmp & row counts)
    │   ├── ResultDock.tsx                 # Draggable Final Result Set table + Next Question action
    │   ├── CompletionCelebrationModal.tsx # Animated celebration modal on subtopic/module completion
    │   ├── EmptyWorkspace.tsx             # Fallback views if curriculum/trace cannot load
    │   └── ErrorBoundary.tsx              # Graceful WebGL recovery boundary
    └── scene/
        ├── LandingBackground3D.tsx        # Cursor-playable 3D background cosmos, particles & nodes
        ├── LandingHero3D.tsx              # Live 3D landing preview canvas with lerped framing
        ├── layoutEngine.ts                # Pure frame -> 3D coordinates, widths & SceneBounds
        ├── SlabHeader3D.tsx               # GSAP-animated headers, column bars & DDL schema cards
        ├── SqlRow3D.tsx                   # Chamfered row slabs, SDF text, hover lift & transitions
        ├── SceneEffects.tsx               # Disk base, scan beam, join bridges, buckets & limit box
        └── SqlTheatreCanvas.tsx           # Main workspace Canvas, CameraController & panX scrollbar
```

---

## 4. `bharat_store` Practice Database (`src/data/bharatStore.ts`)

Every exercise runs against **`bharat_store`**, a realistic relational dataset containing **7 tables and 81 total records** with primary keys, foreign keys, self-referencing hierarchies, `NULL` values, and uncleaned text for data-cleaning tasks:

| Table | Rows | Cols | Primary Key & Foreign Keys | Description |
|---|---:|---:|---|---|
| `departments` | 5 | 4 | `PK: dept_id` | Engineering, Sales, Marketing, HR, and Operations with INR budgets |
| `employees` | 14 | 9 | `PK: emp_id`, `FK: dept_id -> departments.dept_id`, `Self-FK: manager_id -> employees.emp_id` | Indian & international staff with salaries, nullable bonuses, hire dates & reporting lines |
| `customers` | 10 | 6 | `PK: customer_id` | Customer directory including missing (`NULL`) emails & account segments |
| `products` | 10 | 5 | `PK: product_id` | Store catalog across 5 categories with INR prices & stock quantities |
| `orders` | 14 | 6 | `PK: order_id`, `FK: customer_id -> customers.customer_id` | Order records (`Delivered`, `Shipped`, `Cancelled`), nullable INR discounts & payment modes |
| `order_items` | 20 | 5 | `PK: item_id`, `FK: order_id -> orders.order_id`, `FK: product_id -> products.product_id` | Order line-items tracking quantity and `unit_price_inr` |
| `raw_customer_leads` | 8 | 6 | `PK: lead_id` | Intentional whitespace noise, mixed casing, `NULL`s, and duplicate leads |

---

## 5. Structured 8-Module Curriculum (`src/problems/`)

| Module | Title | Subtopics | Queries | Core Topics Covered |
|---|---|---:|---:|---|
| Module 1 | Relational Database Foundations | 5 | 25 | `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, table columns & basic `COUNT` |
| Module 2 | SELECT & Filtering | 4 | 20 | Computed expressions, `AS`, `WHERE`, `AND`/`OR`/`NOT`, `IN`, `BETWEEN`, `LIKE` |
| Module 3 | Sorting, Limiting & Aggregation | 3 | 15 | `ORDER BY ASC/DESC`, `LIMIT`/`OFFSET`, `COUNT`/`SUM`/`AVG`/`MIN`/`MAX`, `GROUP BY` |
| Module 4 | HAVING & Conditional Analysis | 3 | 15 | Group filtering with `HAVING`, `WHERE` vs `HAVING`, `CASE WHEN` conditional aggregation |
| Module 5 | Joins | 4 | 20 | `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, multi-table revenue joins, self-joins, fan-out fixes |
| Module 6 | Subqueries & CTEs | 3 | 15 | Scalar subqueries, `IN` subqueries, derived tables, `EXISTS`, `WITH` CTEs |
| Module 7 | Window Functions | 3 | 15 | `OVER()`, `PARTITION BY`, `ORDER BY`, `ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`, running sums |
| Module 8 | Data Cleaning Queries | 4 | 20 | `IS NULL`, `COALESCE`, `TRIM`/`UPPER`/`LOWER`, duplicate detection & standardization |

**Totals**: **8 Modules · 29 Subtopics · 145 Queries**, every one automatically verified by Vitest against its expected result table.

---

## 6. Deep-Dive Architecture & Implementation Details

### 6.1 3D Landing Experience (`LandingPage.tsx`, `LandingBackground3D.tsx`, `Card3D.tsx`, `SqlVisual3D.tsx`)
1. **Cursor-Playable WebGL Spatial Background (`LandingBackground3D.tsx`)**:
   - Captures passive window `pointermove`, `pointerdown`, and `scroll` events into a `cursorRef` so background 3D interaction works smoothly everywhere on the page without blocking UI clicks.
   - Renders 6 floating 3D SQL objects (`db` cylinders, `slab` table stacks, wireframe + solid `octa` polyhedra), 2 orbital torus rings, a perspective floor grid, a glowing cursor-tracking 3D torus halo (`cursorRingRef`), and 140 tuple particles (`posAttr.setXYZ`) that swirl around the cursor and ripple outward on click.
   - Wrapped in `memo` with module-level shared edge geometry (`SLAB_EDGES_GEOMETRY`) and `dpr={[1, 1.5]}` for smooth frame rates during scroll.
2. **Smooth 3D Cards & Oval Effects (`Card3D.tsx`, `SqlVisual3D.tsx`)**:
   - All **22 landing cards** (4 metrics, 4 importance, 6 features, 8 curriculum modules) use `.card-3d-shell` GPU transforms updated via `requestAnimationFrame` CSS variables (`--card-rx`, `--card-ry`, `--spot-x`, `--spot-y`)—eliminating `backdrop-blur` scroll lag while providing cursor-tracking Oval spotlights and ambient top bevels.
   - Each card embeds a custom `SqlVisual3D` sculptural CSS-3D model (`modules-stack`, `cube-matrix`, `db-cylinder`, `study-gem`, `execution-pipeline`, `join-bridges`, `crud-blocks`, `filter-sieve`, `pan-stage`, `celebration-trophy`, `theme-prism`, `hash-buckets`, `subquery-nested`, `window-tiers`, `data-scrub`) hovering over dual spinning/pulsing 3D orbital Oval rings.
3. **Shifting Navbar Box, Live 3D Demo Console & Footer (`LandingPage.tsx`, `LandingHero3D.tsx`)**:
   - Fixed header tracks section visibility via `IntersectionObserver` and glides a spring-animated box (`layoutId="landing-nav-active-box"`) smoothly across sections (`preview`, `importance`, `features`, `curriculum`).
   - Live interactive `LandingHero3D` console previews `GROUP BY + JOIN`, `CREATE TABLE`, `INNER JOIN`, and `WINDOW RANK` side-by-side with syntax-highlighted SQL steps.
   - Full 4-column CTA + Site Footer links directly to page sections, Dark/Light theme toggle, and all 8 curriculum modules.

### 6.2 In-Browser SQL Engine & Trace Pipeline (`src/engine/`)
- **`sqlParser.ts`**: Tokenizes and parses `SELECT` queries, DDL (`CREATE TABLE (...)`), and CRUD/DML statements (`INSERT INTO`, `UPDATE ... SET`, `DELETE FROM`, `TRUNCATE TABLE`), `WITH` CTEs, joins, subqueries, `CASE WHEN`, and window functions into strongly typed ASTs.
- **`sqlEvaluator.ts`**: Implements SQL three-valued `NULL` logic (`NULL = 5` is `null`; `NULL` sorts last in `ASC`), `COUNT`/`SUM`/`AVG`/`MIN`/`MAX`, `ROUND`, `COALESCE`, `UPPER`/`LOWER`/`TRIM`, `LIKE` pattern matching, window functions, and multi-key stable sorting.
- **`stepBuilder.ts`**: Automatically constructs logical execution steps (`ProblemStep[]`) with multi-line clause ranges (`lines`) and rich descriptions whenever a problem relies on auto-traced steps, ensuring DDL `CREATE TABLE` shows schema blueprint → attribute columns → constraints cleanly without prematurely displaying uninserted data.
- **`traceEngine.ts`**: Executes the query step-by-step into immutable `StepTraceFrame[]` snapshots carrying `stageMode`, `schemaSpecs`, `joinConnections`, `buckets`, `highlightedColumns`, `limitWindow`, `rowsIn`, and `rowsOut`, and compares output against `problem.expected` (`matchesExpected`).

### 6.3 3D Workspace Stage & Smooth Animations (`src/scene/`)
- **`layoutEngine.ts` (`computeSceneLayout`)**: Dynamically measures header and formatted cell widths (`computeColumnWidths`), lays out single or dual tables cleanly so right-side columns (`manager_id`, `city`, etc.) are never clipped, computes hash-bucket grid coordinates, and calculates exact `SceneBounds`.
- **`SlabHeader3D.tsx`**: Uses `useGSAP` to smoothly glide table headers (`0.65s power3.out`), expand table header width (`0.56s power3.out`), animate individual `AnimatedColHeader` labels, and spring-reveal `AnimatedSchemaCard` attribute cards during `CREATE TABLE`.
- **`SqlRow3D.tsx`**: Renders chamfered `<RoundedBox>` row slabs with alternating Dark/Light surface fills, crisp outlines, status strips, hex addresses, `"xN"` distinct duplicate badges, and GSAP step transitions (disk rises, beam-synced filter drifts, Z-arc sort swaps, and bucket flights).
- **`SqlTheatreCanvas.tsx`**: Configures `<Canvas>` lighting for both Light and Dark modes, `<EffectComposer><Bloom /></EffectComposer>` (in Dark mode), aspect-aware GSAP `CameraController`, `OrbitControls`, click-to-advance (`Math.hypot(dx, dy) < 5`), and bottom floating horizontal `panX` controls (`-1..+1`) to inspect wide 3D tables smoothly.

### 6.4 Workspace UI Controls & Progression (`src/components/`, `src/store/`)
- **`TopBar.tsx` & `ProblemDrawer.tsx`**: Clean `View Modules` dropdown trigger (preventing long titles from crowding the header) opening a scrollable module/subtopic/question drawer with completion checkmarks and `DEV` trace verification status.
- **`DatabaseTablesModal.tsx`**: Interactive `View Tables` inspector displaying all 7 `bharat_store` tables, `PK`/`FK` pills, data types, INR currency formatting, and full visible columns.
- **`ExecutionOrderTracker.tsx` & `LeftPanel.tsx`**: Starts with clauses hidden at Step `0` (`no-spoiler` teaching flow), reveals clauses sequentially as you step forward, and provides `Prev Question` / `Next Question` progression controls.
- **`ResultDock.tsx` & `CompletionCelebrationModal.tsx`**: Vertically draggable `Final Result Set` drawer (drag bar or double-click to expand) paired with an animated celebration flare modal whenever all questions in a subtopic, module, or the full guide are solved.

---

## 7. Light Mode & Dark Mode System (`src/index.css`)

Theme switching (`toggleTheme` in `useTheatreStore`, persisted to `localStorage`) updates `data-theme="dark" | "light"` on `document.documentElement`:
- **Workspace Dark Mode**: Preserved crisp `#000000` canvas contrast paired with neon `#2DD4BF` teal, `#8B8CF6` indigo, `#67E8F9` cyan, and `#F5C26B` amber accents.
- **Workspace Light Mode**: Calibrated slate-tinted porcelain surfaces (`#F8FAFC` / `#FFFFFF`), deeper high-contrast `#0F766E` teal, `#4F46E5` indigo, `#0369A1` cyan, and `#B45309` amber tokens so all 3D table headers, row text, scan beams, and overlays remain sharply readable.
- **Landing Theme Tokens (`--landing-*`)**: `--landing-card-bg`, `--landing-card-border`, `--landing-card-shadow`, `--landing-plate-tint`, `--landing-section-band`, and `--landing-nav-bg` give Light Mode glossy translucent cards and jewel-toned 3D visuals matching Dark Mode vibrancy.

---

## 8. Manual Customization & Extension Cookbook

### A. Adding or Editing Curriculum Queries
1. Add or update problems inside [src/problems/module1.ts](src/problems/module1.ts) through `module8.ts` (each problem references `BHARAT_STORE_TABLES_MAP` or custom table data).
2. `stepBuilder.ts` can auto-generate logical execution steps if `steps` is omitted, or you can author explicit `ProblemStep[]`.
3. Run `npm test` — [traceEngine.test.ts](src/engine/traceEngine.test.ts) verifies all `PROBLEMS` match their `expected` result table.

### B. Customizing Landing 3D Cards & Background
- Adjust 3D card tilt range or oval spotlight size in [src/components/Card3D.tsx](src/components/Card3D.tsx) and `.card-3d-shell` in [src/index.css](src/index.css).
- Add new isometric 3D emblems in [src/components/SqlVisual3D.tsx](src/components/SqlVisual3D.tsx) and assign variants in [src/components/LandingPage.tsx](src/components/LandingPage.tsx).
- Tune background 3D node positions, cursor influence radius, or particle count in [src/scene/LandingBackground3D.tsx](src/scene/LandingBackground3D.tsx).

### C. Tuning 3D Workspace Layout & Camera Margins
- Edit row spacing, column width calculations, or split-table centering in [src/scene/layoutEngine.ts](src/scene/layoutEngine.ts).
- Adjust header glide/spring timings in [src/scene/SlabHeader3D.tsx](src/scene/SlabHeader3D.tsx) and row transitions in [src/scene/SqlRow3D.tsx](src/scene/SqlRow3D.tsx).
- Tune `CameraController` safe-area fractions or horizontal `panX` range in [src/scene/SqlTheatreCanvas.tsx](src/scene/SqlTheatreCanvas.tsx).

---

## 9. Essential Development Commands

| Command | Action |
|---|---|
| `npm run dev` | Starts Vite development server with HMR |
| `npm test` | Runs Vitest suite (`148` tests validating `bharat_store` & all `145` problems) |
| `npm run lint` | Runs ESLint across all `.ts` and `.tsx` source files |
| `npm run format` | Formats all files in `src/` with Prettier |
| `npm run build` | Runs `tsc -b` strict type-check followed by `vite build` |
