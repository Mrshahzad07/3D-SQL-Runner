# SQL Theatre — Interactive 3D SQL Execution Studio

**SQL Theatre** is an interactive, client-only 3D SQL visualization and interview-practice platform powered by React 19, Three.js (`@react-three/fiber`), GSAP, CodeMirror 6, and a custom in-browser SQL parser & step-trace engine running against the **7-table `bharat_store`** database (**8 modules · 29 subtopics · 145 verified queries**).

Rather than showing static query text and tables, SQL Theatre executes each query step-by-step in **logical database execution order** while smoothly animating every schema change, disk load, filter scan, join bridge, hash bucket, window rank, sort arc, and result emission in interactive 3D.

---

## Key Features

### Interactive 3D Landing Page
- **Cursor-Playable 3D Spatial Background** ([LandingBackground3D.tsx](src/scene/LandingBackground3D.tsx)): Live WebGL backdrop with 3D database cylinders, layered table slabs, wireframe octahedra, tilted orbital rings, and a 140-particle constellation that swirls, magnetizes, and ripples dynamically as you move your mouse or click anywhere.
- **Live Split-Screen 3D Demo Console** ([LandingHero3D.tsx](src/scene/LandingHero3D.tsx)): Interactive preview showcasing `GROUP BY + JOIN`, `CREATE TABLE`, `INNER JOIN`, and `WINDOW RANK` step-by-step with cursor/drag orbit.
- **3D Tilt Cards & Oval Halos** ([Card3D.tsx](src/components/Card3D.tsx), [SqlVisual3D.tsx](src/components/SqlVisual3D.tsx)): Hardware-accelerated `preserve-3d` cards with smooth `requestAnimationFrame` tilt, cursor-tracking elliptical Oval spotlights, and 15 custom sculpted CSS-3D SQL visuals above spinning orbital rings.
- **Fixed Glass Navbar & Site Footer** ([LandingPage.tsx](src/components/LandingPage.tsx)): Spring-animated shifting active-section pill (`IntersectionObserver`) and a 4-column footer linking directly into landing sections and curriculum modules.

### Interactive 3D Studio Workspace
- **Full DDL, CRUD & Analytical SQL Trace Engine**:
  - Visualizes `CREATE TABLE` attribute-by-attribute (blueprint → columns & types → constraints), `INSERT INTO`, `UPDATE ... SET`, `DELETE`, `TRUNCATE`, `SELECT`, `DISTINCT`, `JOIN` (`INNER`, `LEFT`, `RIGHT`, self-joins), `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`/`OFFSET`, subqueries, CTEs (`WITH`), `CASE WHEN`, and window functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `OVER (PARTITION BY ...)`).
- **No-Spoiler Execution-Order Tracker** ([ExecutionOrderTracker.tsx](src/components/ExecutionOrderTracker.tsx)): Clauses remain hidden at Step `0` and reveal one-by-one as you step forward—ideal for self-testing or classroom walkthroughs.
- **Read-Only CodeMirror 6 Viewer** ([QueryEditor.tsx](src/components/QueryEditor.tsx)): Highlights active, completed, and upcoming SQL lines with multi-line clause support.
- **Smooth 3D Stage & Horizontal Table Pan** ([SqlTheatreCanvas.tsx](src/scene/SqlTheatreCanvas.tsx), [SlabHeader3D.tsx](src/scene/SlabHeader3D.tsx), [SqlRow3D.tsx](src/scene/SqlRow3D.tsx)): Aspect-aware GSAP `CameraController`, `OrbitControls`, stable `TraceRow` ID choreography, and a horizontal pan bar (`panX`) for wide 3D tables.
- **Schema Explorer & Resizable Result Dock**:
  - [DatabaseTablesModal.tsx](src/components/DatabaseTablesModal.tsx): Inspect all 7 `bharat_store` tables, `PK`/`FK` links, SQL types, nullability, and full visible columns.
  - [ResultDock.tsx](src/components/ResultDock.tsx): Drag the top handle up/down (or double-click) to resize the Final Result Set table and advance directly to the next question.
- **Curriculum Progression & Celebrations** ([CompletionCelebrationModal.tsx](src/components/CompletionCelebrationModal.tsx)): Persistent completion tracking (`localStorage`) with celebratory flare modals when clearing subtopics, modules, or the full syllabus.
- **Light & Dark Studio Themes**: Both Landing Page and 3D Workspace feature calibrated Dark Mode (neon teal/indigo on obsidian/sapphire) and high-contrast Light Mode palettes.

---

## `bharat_store` Database Schema (7 Tables · 81 Rows)

| Table | Rows | Columns | Purpose |
|---|---:|---:|---|
| `departments` | 5 | 4 | Departments, office cities, annual INR budgets |
| `employees` | 14 | 9 | Staff records, salaries/bonuses in INR, self-FK `manager_id` |
| `customers` | 10 | 6 | Customer directory including missing (`NULL`) emails for cleaning tasks |
| `products` | 10 | 5 | Catalog items across categories with INR pricing and stock |
| `orders` | 14 | 6 | Customer orders with status and timestamps |
| `order_items` | 20 | 5 | Line items linking `orders` and `products` |
| `raw_customer_leads` | 8 | 6 | Dirty whitespace, casing, and duplicate lead records |

---

## 8-Module Curriculum (145 Verified Queries)

| Module | Topic Focus | Subtopics | Queries |
|---|---|---:|---:|
| Module 1 | Relational Database Foundations (DDL, CRUD, `TRUNCATE`, Basics) | 5 | 25 |
| Module 2 | `SELECT`, Aliases, `WHERE`, `IN`, `BETWEEN`, `LIKE` | 4 | 20 |
| Module 3 | `ORDER BY`, `LIMIT`/`OFFSET`, Aggregates & `GROUP BY` | 3 | 15 |
| Module 4 | `HAVING`, Row-vs-Group Filtering & `CASE WHEN` | 3 | 15 |
| Module 5 | `INNER`, `LEFT`, `RIGHT`, Multi-Table & Self Joins | 4 | 20 |
| Module 6 | Scalar, `IN`, Correlated Subqueries & `WITH` CTEs | 3 | 15 |
| Module 7 | Window Functions (`OVER`, `PARTITION BY`, `RANK`, `DENSE_RANK`, `LAG`) | 3 | 15 |
| Module 8 | Data Cleaning Queries (`IS NULL`, `COALESCE`, Dedup, String Ops) | 4 | 20 |

---

## Tech Stack

- **UI & Build**: React 19 (`^19.3.1`), TypeScript (`^5.9.3`), Vite (`^8.4.1`), Tailwind CSS v4 (`^4.3.5`)
- **3D & Motion**: Three.js (`^0.187.0`), `@react-three/fiber` (`^9.8.2`), `@react-three/drei` (`^10.7.9`), `@react-three/postprocessing` (`^3.2.2`), GSAP (`^3.15.1`) + `@gsap/react`, Framer Motion (`^14.14.0`)
- **Editor & State**: CodeMirror 6 (`@codemirror/*`), Zustand (`^5.1.0`), Lucide Icons, `@fontsource/inter`, `@fontsource/jetbrains-mono`
- **Quality**: Vitest (`^5.1.2` — 148 passing engine & curriculum checks), ESLint 9, Prettier

---

## Getting Started

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Run all 148 Vitest unit & curriculum verification tests
npm test

# Lint codebase with ESLint
npm run lint

# Format source files with Prettier
npm run format

# Type-check and create production build
npm run build
```

---

## Workspace Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Space` / `Right Arrow` / `PageDown` | Next execution step |
| `Left Arrow` / `PageUp` | Previous execution step |
| `R` | Reset query to Step 0 |
| `I` | Toggle Engine Internals overlay |
| `P` | Toggle Presenter Mode |
| `T` | Toggle Dark / Light Studio Theme |
| `V` | Toggle View Tables (`bharat_store` Schema Modal) |
| `F` | Toggle Fullscreen |
| `Escape` | Close drawers/modals |

---

## Detailed Documentation

- Full architecture, module walkthroughs, 3D scene internals, and customization cookbook: [SQL_THEATRE_DOCUMENTATION.md](SQL_THEATRE_DOCUMENTATION.md)
- Printable PDF manual: [SQL_THEATRE_DOCUMENTATION.pdf](SQL_THEATRE_DOCUMENTATION.pdf)
