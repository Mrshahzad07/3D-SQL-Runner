export type SqlValue = string | number | boolean | null;

export interface TableData {
  columns: string[];
  rows: SqlValue[][];
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type SqlClause =
  | 'CREATE'
  | 'COLUMNS'
  | 'CONSTRAINTS'
  | 'INSERT'
  | 'VALUES'
  | 'UPDATE'
  | 'SET'
  | 'DELETE'
  | 'TRUNCATE'
  | 'FROM'
  | 'JOIN'
  | 'WHERE'
  | 'GROUP BY'
  | 'HAVING'
  | 'SELECT'
  | 'DISTINCT'
  | 'ORDER BY'
  | 'LIMIT';

export type MemoryRegion = 'disk' | 'buf' | 'hash' | 'sort' | 'tmp';

export type StepAction =
  | 'intro'
  | 'loadTable'
  | 'loadSecondTable'
  | 'joinMatch'
  | 'filterRows'
  | 'bucketRows'
  | 'aggregate'
  | 'filterGroups'
  | 'project'
  | 'distinct'
  | 'sort'
  | 'limitOffset'
  | 'returnResult';

export interface ProblemStep {
  line: number;
  lines?: number[];
  clause: SqlClause | null;
  action: StepAction;
  args: Record<string, unknown>;
  operator: string;
  memory: MemoryRegion;
  explain: string;
}

export interface ProblemDefinition {
  id: number;
  title: string;
  difficulty: Difficulty;
  statement: string;
  answerSummary?: string;
  moduleId?: string;
  subtopicId?: string;
  tables: Record<string, TableData>;
  queryLines: string[];
  expected: TableData;
  steps?: ProblemStep[];
}

export interface SqlSubtopic {
  id: string;
  title: string;
  sourceFile?: string;
  interviewNotes?: string;
  problems: ProblemDefinition[];
}

export interface SqlModule {
  id: string;
  title: string;
  description?: string;
  subtopics: SqlSubtopic[];
}

/**
 * A row tracked by the trace engine with a stable identity across steps
 * so 3D row objects can smoothly move, sort, filter, and merge.
 */
export interface TraceRow {
  id: string;
  originIds: string[];
  address: string;
  cells: SqlValue[];
  /** Qualified column map for expression evaluation (e.g., "e.salary", "salary", "Employee.id") */
  record: Record<string, SqlValue>;
  /** Status relative to the current step */
  status: 'active' | 'kept' | 'filtered' | 'dimmed';
  /** Bucket key assigned during GROUP BY */
  bucketKey?: string;
  /** Duplicate count badge left after DISTINCT */
  duplicateCount?: number;
  /** Which cell indices are NULL due to LEFT JOIN miss */
  nullMask?: boolean[];
  /** Which cell indices changed/were computed in this step */
  changedCells?: boolean[];
}

export interface JoinConnection {
  leftRowId: string;
  rightRowId: string | null;
  leftKeyValue: SqlValue;
  matched: boolean;
}

export interface BucketGroup {
  key: string;
  label: string;
  rowIds: string[];
  hashSlot: number;
}

export interface StepTraceFrame {
  stepIndex: number;
  step: ProblemStep;
  columns: string[];
  rows: TraceRow[];
  /** Optional secondary table (e.g. during loadSecondTable or joinMatch) */
  secondaryTableName?: string;
  secondaryColumns?: string[];
  secondaryRows?: TraceRow[];
  /** Primary table name for display */
  primaryTableName?: string;
  /** Join visual connectors */
  joinConnections?: JoinConnection[];
  joinLeftColsCount?: number;
  /** Group By buckets */
  buckets?: BucketGroup[];
  /** Filter condition label for scan beam */
  conditionText?: string;
  /** Columns highlighted (e.g. sort key, join key, projected cols) */
  highlightedColumns?: string[];
  /** Columns dropped during SELECT projection */
  droppedColumns?: string[];
  /** Sort direction specs */
  sortSpecs?: { column: string; direction: 'ASC' | 'DESC' }[];
  /** Window frame for LIMIT / OFFSET */
  limitWindow?: { offset: number; limit: number };
  /** Visual lifecycle hint for DDL/DML 3D stage transitions */
  stageMode?:
    | 'create-blueprint'
    | 'create-columns'
    | 'create-seed'
    | 'insert-stage'
    | 'update-mutate'
    | 'delete-sweep'
    | 'truncate-empty';
  /** Column schema metadata shown when creating or inspecting table structure in 3D */
  schemaSpecs?: { name: string; typeTag: string; constraint?: string }[];
  /** Row counts for Internals panel */
  rowsIn: number;
  rowsOut: number;
}

export interface ProblemExecutionTrace {
  problem: ProblemDefinition;
  frames: StepTraceFrame[];
  finalResult: TableData;
  matchesExpected: boolean;
  mismatchReason?: string;
  error?: string;
}
