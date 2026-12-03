import type { SqlValue } from '../types/problem';

export type Expr =
  | { kind: 'literal'; value: SqlValue }
  | { kind: 'column'; table?: string; name: string }
  | { kind: 'unary'; op: 'NOT' | '-'; expr: Expr }
  | {
      kind: 'binary';
      op:
        | '='
        | '<>'
        | '!='
        | '<'
        | '>'
        | '<='
        | '>='
        | 'AND'
        | 'OR'
        | 'LIKE'
        | '+'
        | '-'
        | '*'
        | '/'
        | '||';
      left: Expr;
      right: Expr;
    }
  | { kind: 'isNull'; expr: Expr; negated: boolean }
  | { kind: 'between'; expr: Expr; low: Expr; high: Expr; negated: boolean }
  | { kind: 'in'; expr: Expr; values?: Expr[]; subquery?: SelectAst; negated: boolean }
  | { kind: 'exists'; subquery: SelectAst; negated: boolean }
  | { kind: 'subquery'; subquery: SelectAst }
  | { kind: 'cast'; expr: Expr; targetType: string }
  | { kind: 'call'; name: string; args: Expr[]; distinct?: boolean }
  | {
      kind: 'window';
      func: string;
      args: Expr[];
      partitionBy: Expr[];
      orderBy: OrderByItem[];
    }
  | { kind: 'case'; whens: { cond: Expr; then: Expr }[]; elseExpr?: Expr };

export interface SelectItem {
  expr: Expr;
  alias?: string;
}

export interface TableRef {
  table?: string;
  subquery?: SelectAst;
  alias?: string;
}

export interface JoinClause {
  type: 'INNER' | 'LEFT' | 'RIGHT' | 'CROSS';
  table?: string;
  subquery?: SelectAst;
  alias?: string;
  on?: Expr;
}

export interface OrderByItem {
  expr: Expr;
  direction: 'ASC' | 'DESC';
}

export interface CteDef {
  name: string;
  query: SelectAst;
}

export interface SelectAst {
  kind: 'select';
  ctes: CteDef[];
  distinct: boolean;
  selectItems: SelectItem[];
  from: TableRef;
  joins: JoinClause[];
  where?: Expr;
  groupBy: Expr[];
  having?: Expr;
  orderBy: OrderByItem[];
  limit?: number;
  offset?: number;
}

export interface SchemaColumnSpec {
  name: string;
  typeTag: string;
  constraint?: string;
}

export interface DdlCreateAst {
  kind: 'createTable';
  tableName: string;
  schemaColumns: SchemaColumnSpec[];
  rawSql: string;
}

export interface DdlTruncateAst {
  kind: 'truncateTable';
  tableName: string;
}

export interface DmlInsertAst {
  kind: 'insert';
  tableName: string;
  columns: string[];
  values: SqlValue[][];
}

export interface DmlUpdateAst {
  kind: 'update';
  tableName: string;
  assignments: { column: string; expr: Expr }[];
  where?: Expr;
}

export interface DmlDeleteAst {
  kind: 'delete';
  statements: { tableName: string; where?: Expr }[];
}

export type ParsedStatement =
  SelectAst | DdlCreateAst | DdlTruncateAst | DmlInsertAst | DmlUpdateAst | DmlDeleteAst;

interface Token {
  type: 'word' | 'number' | 'string' | 'op' | 'punct';
  value: string;
  upper: string;
}

const KEYWORDS = new Set([
  'WITH',
  'SELECT',
  'DISTINCT',
  'FROM',
  'INNER',
  'LEFT',
  'RIGHT',
  'CROSS',
  'OUTER',
  'JOIN',
  'ON',
  'WHERE',
  'GROUP',
  'BY',
  'HAVING',
  'ORDER',
  'ASC',
  'DESC',
  'LIMIT',
  'OFFSET',
  'AS',
  'AND',
  'OR',
  'NOT',
  'IN',
  'BETWEEN',
  'LIKE',
  'IS',
  'NULL',
  'TRUE',
  'FALSE',
  'OVER',
  'PARTITION',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'EXISTS',
  'CAST',
  'CREATE',
  'TABLE',
  'INSERT',
  'INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE',
]);

export function tokenizeSql(sql: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = sql.length;

  while (i < len) {
    const ch = sql[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '-' && sql[i + 1] === '-') {
      while (i < len && sql[i] !== '\n') i++;
      continue;
    }

    if (ch === "'") {
      let str = '';
      i++;
      while (i < len) {
        if (sql[i] === "'" && sql[i + 1] === "'") {
          str += "'";
          i += 2;
        } else if (sql[i] === "'") {
          i++;
          break;
        } else {
          str += sql[i++];
        }
      }
      tokens.push({ type: 'string', value: str, upper: str });
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < len && /[0-9.]/.test(sql[i])) {
        num += sql[i++];
      }
      tokens.push({ type: 'number', value: num, upper: num });
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let word = '';
      while (i < len && /[A-Za-z0-9_]/.test(sql[i])) {
        word += sql[i++];
      }
      tokens.push({ type: 'word', value: word, upper: word.toUpperCase() });
      continue;
    }

    const two = sql.slice(i, i + 2);
    if (two === '<>' || two === '!=' || two === '<=' || two === '>=' || two === '||') {
      tokens.push({ type: 'op', value: two, upper: two });
      i += 2;
      continue;
    }

    if ('=<>+-*/'.includes(ch)) {
      tokens.push({ type: 'op', value: ch, upper: ch });
      i++;
      continue;
    }

    if ('(),.;'.includes(ch)) {
      tokens.push({ type: 'punct', value: ch, upper: ch });
      i++;
      continue;
    }

    throw new Error(`Unexpected character in SQL: ${ch}`);
  }

  return tokens;
}

class Parser {
  private pos = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly rawSql: string
  ) {}

  private peek(offset = 0): Token | undefined {
    return this.tokens[this.pos + offset];
  }

  private consume(): Token {
    const t = this.tokens[this.pos++];
    if (!t) throw new Error('Unexpected end of SQL query');
    return t;
  }

  private matchWord(upper: string): boolean {
    const t = this.peek();
    if (t && t.type === 'word' && t.upper === upper) {
      this.pos++;
      return true;
    }
    return false;
  }

  private matchPunct(p: string): boolean {
    const t = this.peek();
    if (t && t.type === 'punct' && t.value === p) {
      this.pos++;
      return true;
    }
    return false;
  }

  private expectWord(upper: string): Token {
    const t = this.peek();
    if (!t || t.type !== 'word' || t.upper !== upper) {
      throw new Error(`Expected keyword ${upper}, got ${t?.value ?? 'EOF'}`);
    }
    this.pos++;
    return t;
  }

  private expectPunct(p: string): Token {
    const t = this.peek();
    if (!t || t.type !== 'punct' || t.value !== p) {
      throw new Error(`Expected '${p}', got '${t?.value ?? 'EOF'}'`);
    }
    this.pos++;
    return t;
  }

  private isClauseStart(): boolean {
    const t = this.peek();
    if (!t || t.type !== 'word') return false;
    return (
      t.upper === 'FROM' ||
      t.upper === 'INNER' ||
      t.upper === 'LEFT' ||
      t.upper === 'RIGHT' ||
      t.upper === 'CROSS' ||
      t.upper === 'JOIN' ||
      t.upper === 'WHERE' ||
      t.upper === 'GROUP' ||
      t.upper === 'HAVING' ||
      t.upper === 'ORDER' ||
      t.upper === 'LIMIT' ||
      t.upper === 'OFFSET'
    );
  }

  parseStatement(): ParsedStatement {
    const first = this.peek();
    if (!first) throw new Error('Empty SQL statement');

    if (first.type === 'word' && first.upper === 'CREATE') {
      return this.parseCreateTable();
    }

    if (first.type === 'word' && first.upper === 'TRUNCATE') {
      this.consume();
      this.matchWord('TABLE');
      const tableName = this.consume().value;
      this.matchPunct(';');
      return { kind: 'truncateTable', tableName };
    }

    if (first.type === 'word' && first.upper === 'INSERT') {
      return this.parseInsert();
    }

    if (first.type === 'word' && first.upper === 'UPDATE') {
      return this.parseUpdate();
    }

    if (first.type === 'word' && first.upper === 'DELETE') {
      return this.parseDeleteStatements();
    }

    return this.parseSelectOrWith();
  }

  private parseCreateTable(): DdlCreateAst {
    this.expectWord('CREATE');
    this.expectWord('TABLE');
    const tableName = this.consume().value;
    const schemaColumns: SchemaColumnSpec[] = [];

    if (this.matchPunct('(')) {
      const items: Token[][] = [];
      let current: Token[] = [];
      let depth = 0;

      while (this.pos < this.tokens.length) {
        const tok = this.consume();
        if (tok.type === 'punct' && tok.value === '(') {
          depth++;
          current.push(tok);
        } else if (tok.type === 'punct' && tok.value === ')') {
          if (depth === 0) {
            if (current.length > 0) items.push(current);
            break;
          }
          depth--;
          current.push(tok);
        } else if (tok.type === 'punct' && tok.value === ',' && depth === 0) {
          if (current.length > 0) items.push(current);
          current = [];
        } else {
          current.push(tok);
        }
      }

      const tableConstraintTags = new Map<string, string[]>();
      for (const item of items) {
        if (item.length === 0) continue;
        const headUpper = item[0].upper;
        if (
          headUpper === 'PRIMARY' ||
          headUpper === 'FOREIGN' ||
          headUpper === 'UNIQUE' ||
          headUpper === 'CHECK' ||
          headUpper === 'CONSTRAINT'
        ) {
          // Attach PK / FK tags to referenced column names
          const tag = headUpper === 'PRIMARY' ? 'PK' : headUpper === 'FOREIGN' ? 'FK' : headUpper;
          const openIdx = item.findIndex((x) => x.type === 'punct' && x.value === '(');
          const closeIdx = item.findIndex(
            (x, i) => i > openIdx && x.type === 'punct' && x.value === ')'
          );
          if (openIdx >= 0 && closeIdx > openIdx) {
            for (let k = openIdx + 1; k < closeIdx; k++) {
              if (item[k].type === 'word') {
                const colKey = item[k].value.toLowerCase();
                const list = tableConstraintTags.get(colKey) ?? [];
                if (!list.includes(tag)) list.push(tag);
                tableConstraintTags.set(colKey, list);
              }
            }
          }
          continue;
        }

        const name = item[0].value;
        let idx = 1;
        let typeTag = '';
        if (idx < item.length) {
          typeTag = item[idx].value.toUpperCase();
          idx++;
          if (idx < item.length && item[idx].type === 'punct' && item[idx].value === '(') {
            let pDepth = 0;
            const args: string[] = [];
            while (idx < item.length) {
              const tk = item[idx++];
              if (tk.value === '(') pDepth++;
              else if (tk.value === ')') {
                pDepth--;
                if (pDepth === 0) break;
              } else {
                args.push(tk.value);
              }
            }
            typeTag += `(${args.join('')})`;
          }
        }

        const restUpper = item
          .slice(idx)
          .map((x) => x.upper)
          .join(' ');
        const tags: string[] = [];
        if (restUpper.includes('PRIMARY KEY')) tags.push('PK');
        if (restUpper.includes('UNIQUE')) tags.push('UQ');
        if (restUpper.includes('NOT NULL')) tags.push('NOT NULL');
        if (restUpper.includes('CHECK')) tags.push('CHECK');
        if (restUpper.includes('DEFAULT')) tags.push('DEFAULT');
        schemaColumns.push({
          name,
          typeTag: typeTag || 'ANY',
          constraint: tags.length > 0 ? tags.join(' · ') : undefined,
        });
      }

      for (const col of schemaColumns) {
        const extra = tableConstraintTags.get(col.name.toLowerCase());
        if (extra && extra.length > 0) {
          const existing = col.constraint ? [col.constraint] : [];
          for (const tag of extra) {
            if (!existing.includes(tag)) existing.unshift(tag);
          }
          col.constraint = existing.join(' · ');
        }
      }
    }

    this.matchPunct(';');
    return { kind: 'createTable', tableName, schemaColumns, rawSql: this.rawSql };
  }

  private parseInsert(): DmlInsertAst {
    this.expectWord('INSERT');
    this.expectWord('INTO');
    const tableName = this.consume().value;
    const columns: string[] = [];
    if (this.matchPunct('(')) {
      do {
        columns.push(this.consume().value);
      } while (this.matchPunct(','));
      this.expectPunct(')');
    }
    this.expectWord('VALUES');
    const values: SqlValue[][] = [];
    do {
      this.expectPunct('(');
      const row: SqlValue[] = [];
      do {
        const expr = this.parseExpr();
        if (expr.kind === 'literal') row.push(expr.value);
        else if (expr.kind === 'unary' && expr.op === '-' && expr.expr.kind === 'literal') {
          row.push(-Number(expr.expr.value));
        } else {
          row.push(null);
        }
      } while (this.matchPunct(','));
      this.expectPunct(')');
      values.push(row);
    } while (this.matchPunct(','));
    this.matchPunct(';');
    return { kind: 'insert', tableName, columns, values };
  }

  private parseUpdate(): DmlUpdateAst {
    this.expectWord('UPDATE');
    const tableName = this.consume().value;
    this.expectWord('SET');
    const assignments: { column: string; expr: Expr }[] = [];
    do {
      const column = this.consume().value;
      const eq = this.consume();
      if (eq.value !== '=') throw new Error(`Expected '=' in UPDATE SET`);
      const expr = this.parseExpr();
      assignments.push({ column, expr });
    } while (this.matchPunct(','));
    let where: Expr | undefined;
    if (this.matchWord('WHERE')) {
      where = this.parseExpr();
    }
    this.matchPunct(';');
    return { kind: 'update', tableName, assignments, where };
  }

  private parseDeleteStatements(): DmlDeleteAst {
    const statements: { tableName: string; where?: Expr }[] = [];
    while (this.peek()?.type === 'word' && this.peek()?.upper === 'DELETE') {
      this.consume();
      this.expectWord('FROM');
      const tableName = this.consume().value;
      let where: Expr | undefined;
      if (this.matchWord('WHERE')) {
        where = this.parseExpr();
      }
      this.matchPunct(';');
      statements.push({ tableName, where });
    }
    return { kind: 'delete', statements };
  }

  parseSelectOrWith(): SelectAst {
    const ctes: CteDef[] = [];
    if (this.matchWord('WITH')) {
      do {
        const name = this.consume().value;
        this.expectWord('AS');
        this.expectPunct('(');
        const query = this.parseQueryCore([]);
        this.expectPunct(')');
        ctes.push({ name, query });
      } while (this.matchPunct(','));
    }
    return this.parseQueryCore(ctes);
  }

  private parseQueryCore(ctes: CteDef[]): SelectAst {
    this.expectWord('SELECT');
    const distinct = this.matchWord('DISTINCT');

    const selectItems: SelectItem[] = [];
    do {
      const expr = this.parseExpr();
      let alias: string | undefined;
      if (this.matchWord('AS')) {
        alias = this.consume().value;
      } else {
        const next = this.peek();
        if (next && next.type === 'word' && !KEYWORDS.has(next.upper) && !this.isClauseStart()) {
          alias = this.consume().value;
        }
      }
      selectItems.push({ expr, alias });
    } while (this.matchPunct(','));

    this.expectWord('FROM');
    const from = this.parseTableRef();

    const joins: JoinClause[] = [];
    while (true) {
      let joinType: 'INNER' | 'LEFT' | 'RIGHT' | 'CROSS' | null = null;
      if (this.matchWord('INNER')) {
        this.expectWord('JOIN');
        joinType = 'INNER';
      } else if (this.matchWord('LEFT')) {
        this.matchWord('OUTER');
        this.expectWord('JOIN');
        joinType = 'LEFT';
      } else if (this.matchWord('RIGHT')) {
        this.matchWord('OUTER');
        this.expectWord('JOIN');
        joinType = 'RIGHT';
      } else if (this.matchWord('CROSS')) {
        this.expectWord('JOIN');
        joinType = 'CROSS';
      } else if (this.matchWord('JOIN')) {
        joinType = 'INNER';
      }
      if (!joinType) break;

      const ref = this.parseTableRef();
      let on: Expr | undefined;
      if (joinType !== 'CROSS') {
        this.expectWord('ON');
        on = this.parseExpr();
      }
      joins.push({
        type: joinType,
        table: ref.table,
        subquery: ref.subquery,
        alias: ref.alias,
        on,
      });
    }

    let where: Expr | undefined;
    if (this.matchWord('WHERE')) {
      where = this.parseExpr();
    }

    const groupBy: Expr[] = [];
    if (this.matchWord('GROUP')) {
      this.expectWord('BY');
      do {
        groupBy.push(this.parseExpr());
      } while (this.matchPunct(','));
    }

    let having: Expr | undefined;
    if (this.matchWord('HAVING')) {
      having = this.parseExpr();
    }

    const orderBy: OrderByItem[] = [];
    if (this.matchWord('ORDER')) {
      this.expectWord('BY');
      do {
        const expr = this.parseExpr();
        let direction: 'ASC' | 'DESC' = 'ASC';
        if (this.matchWord('DESC')) direction = 'DESC';
        else this.matchWord('ASC');
        orderBy.push({ expr, direction });
      } while (this.matchPunct(','));
    }

    let limit: number | undefined;
    let offset: number | undefined;
    if (this.matchWord('LIMIT')) {
      limit = Number(this.consume().value);
      if (this.matchWord('OFFSET')) {
        offset = Number(this.consume().value);
      } else if (this.matchPunct(',')) {
        offset = limit;
        limit = Number(this.consume().value);
      }
    }
    if (offset === undefined && this.matchWord('OFFSET')) {
      offset = Number(this.consume().value);
    }

    this.matchPunct(';');

    return {
      kind: 'select',
      ctes,
      distinct,
      selectItems,
      from,
      joins,
      where,
      groupBy,
      having,
      orderBy,
      limit,
      offset,
    };
  }

  private parseTableRef(): TableRef {
    if (this.matchPunct('(')) {
      const subquery = this.parseSelectOrWith();
      this.expectPunct(')');
      let alias: string | undefined;
      if (this.matchWord('AS')) {
        alias = this.consume().value;
      } else {
        const next = this.peek();
        if (next && next.type === 'word' && !KEYWORDS.has(next.upper) && !this.isClauseStart()) {
          alias = this.consume().value;
        }
      }
      return { subquery, alias };
    }

    const table = this.consume().value;
    let alias: string | undefined;
    if (this.matchWord('AS')) {
      alias = this.consume().value;
    } else {
      const next = this.peek();
      if (next && next.type === 'word' && !KEYWORDS.has(next.upper) && !this.isClauseStart()) {
        alias = this.consume().value;
      }
    }
    return { table, alias };
  }

  private parseExpr(): Expr {
    return this.parseOr();
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.matchWord('OR')) {
      const right = this.parseAnd();
      left = { kind: 'binary', op: 'OR', left, right };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseNot();
    while (this.matchWord('AND')) {
      const right = this.parseNot();
      left = { kind: 'binary', op: 'AND', left, right };
    }
    return left;
  }

  private parseNot(): Expr {
    if (this.matchWord('NOT')) {
      if (this.matchWord('EXISTS')) {
        this.expectPunct('(');
        const subquery = this.parseSelectOrWith();
        this.expectPunct(')');
        return { kind: 'exists', subquery, negated: true };
      }
      return { kind: 'unary', op: 'NOT', expr: this.parseNot() };
    }
    if (this.matchWord('EXISTS')) {
      this.expectPunct('(');
      const subquery = this.parseSelectOrWith();
      this.expectPunct(')');
      return { kind: 'exists', subquery, negated: false };
    }
    return this.parsePredicate();
  }

  private parsePredicate(): Expr {
    const left = this.parseConcat();

    if (this.matchWord('IS')) {
      const negated = this.matchWord('NOT');
      this.expectWord('NULL');
      return { kind: 'isNull', expr: left, negated };
    }

    let negated = false;
    if (
      this.peek()?.type === 'word' &&
      this.peek()?.upper === 'NOT' &&
      ['IN', 'BETWEEN', 'LIKE'].includes(this.peek(1)?.upper ?? '')
    ) {
      this.consume();
      negated = true;
    }

    if (this.matchWord('BETWEEN')) {
      const low = this.parseConcat();
      this.expectWord('AND');
      const high = this.parseConcat();
      return { kind: 'between', expr: left, low, high, negated };
    }

    if (this.matchWord('IN')) {
      this.expectPunct('(');
      const next = this.peek();
      if (next?.type === 'word' && (next.upper === 'SELECT' || next.upper === 'WITH')) {
        const subquery = this.parseSelectOrWith();
        this.expectPunct(')');
        return { kind: 'in', expr: left, subquery, negated };
      }
      const values: Expr[] = [];
      if (!this.matchPunct(')')) {
        do {
          values.push(this.parseExpr());
        } while (this.matchPunct(','));
        this.expectPunct(')');
      }
      return { kind: 'in', expr: left, values, negated };
    }

    if (this.matchWord('LIKE')) {
      const right = this.parseConcat();
      const expr: Expr = { kind: 'binary', op: 'LIKE', left, right };
      return negated ? { kind: 'unary', op: 'NOT', expr } : expr;
    }

    const t = this.peek();
    if (t && t.type === 'op' && ['=', '<>', '!=', '<', '>', '<=', '>='].includes(t.value)) {
      this.consume();
      const right = this.parseConcat();
      return {
        kind: 'binary',
        op: t.value as '=' | '<>' | '!=' | '<' | '>' | '<=' | '>=',
        left,
        right,
      };
    }

    return left;
  }

  private parseConcat(): Expr {
    let left = this.parseAdd();
    while (this.peek()?.type === 'op' && this.peek()?.value === '||') {
      this.consume();
      const right = this.parseAdd();
      left = { kind: 'binary', op: '||', left, right };
    }
    return left;
  }

  private parseAdd(): Expr {
    let left = this.parseMul();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'op' && (t.value === '+' || t.value === '-')) {
        this.consume();
        const right = this.parseMul();
        left = { kind: 'binary', op: t.value, left, right };
      } else {
        break;
      }
    }
    return left;
  }

  private parseMul(): Expr {
    let left = this.parsePrimary();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'op' && (t.value === '*' || t.value === '/')) {
        this.consume();
        const right = this.parsePrimary();
        left = { kind: 'binary', op: t.value, left, right };
      } else {
        break;
      }
    }
    return left;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (!t) throw new Error('Unexpected end of expression');

    if (t.type === 'op' && t.value === '-') {
      this.consume();
      return { kind: 'unary', op: '-', expr: this.parsePrimary() };
    }

    if (t.type === 'op' && t.value === '*') {
      this.consume();
      return { kind: 'column', name: '*' };
    }

    if (this.matchPunct('(')) {
      const next = this.peek();
      if (next?.type === 'word' && (next.upper === 'SELECT' || next.upper === 'WITH')) {
        const subquery = this.parseSelectOrWith();
        this.expectPunct(')');
        return { kind: 'subquery', subquery };
      }
      const inner = this.parseExpr();
      this.expectPunct(')');
      return inner;
    }

    if (t.type === 'number') {
      this.consume();
      return { kind: 'literal', value: Number(t.value) };
    }

    if (t.type === 'string') {
      this.consume();
      return { kind: 'literal', value: t.value };
    }

    if (t.type === 'word') {
      if (t.upper === 'NULL') {
        this.consume();
        return { kind: 'literal', value: null };
      }
      if (t.upper === 'TRUE') {
        this.consume();
        return { kind: 'literal', value: true };
      }
      if (t.upper === 'FALSE') {
        this.consume();
        return { kind: 'literal', value: false };
      }
      if (t.upper === 'CASE') {
        this.consume();
        const whens: { cond: Expr; then: Expr }[] = [];
        while (this.matchWord('WHEN')) {
          const cond = this.parseExpr();
          this.expectWord('THEN');
          const then = this.parseExpr();
          whens.push({ cond, then });
        }
        let elseExpr: Expr | undefined;
        if (this.matchWord('ELSE')) {
          elseExpr = this.parseExpr();
        }
        this.expectWord('END');
        return { kind: 'case', whens, elseExpr };
      }

      if (t.upper === 'CAST') {
        this.consume();
        this.expectPunct('(');
        const expr = this.parseExpr();
        this.expectWord('AS');
        const targetType = this.consume().value;
        if (this.matchPunct('(')) {
          while (!this.matchPunct(')')) {
            this.consume();
          }
        }
        this.expectPunct(')');
        return { kind: 'cast', expr, targetType };
      }

      const nameTok = this.consume();

      if (this.matchPunct('(')) {
        const fnUpper = nameTok.upper;
        const distinct = this.matchWord('DISTINCT');
        const args: Expr[] = [];
        if (!this.matchPunct(')')) {
          do {
            args.push(this.parseExpr());
          } while (this.matchPunct(','));
          this.expectPunct(')');
        }

        if (this.matchWord('OVER')) {
          this.expectPunct('(');
          const partitionBy: Expr[] = [];
          if (this.matchWord('PARTITION')) {
            this.expectWord('BY');
            do {
              partitionBy.push(this.parseExpr());
            } while (this.matchPunct(','));
          }
          const orderBy: OrderByItem[] = [];
          if (this.matchWord('ORDER')) {
            this.expectWord('BY');
            do {
              const expr = this.parseExpr();
              let direction: 'ASC' | 'DESC' = 'ASC';
              if (this.matchWord('DESC')) direction = 'DESC';
              else this.matchWord('ASC');
              orderBy.push({ expr, direction });
            } while (this.matchPunct(','));
          }
          this.expectPunct(')');
          return {
            kind: 'window',
            func: fnUpper,
            args,
            partitionBy,
            orderBy,
          };
        }

        return { kind: 'call', name: fnUpper, args, distinct };
      }

      if (this.matchPunct('.')) {
        const next = this.consume();
        return { kind: 'column', table: nameTok.value, name: next.value };
      }

      return { kind: 'column', name: nameTok.value };
    }

    throw new Error(`Unexpected token in expression: ${t.value}`);
  }
}

export function parseSqlStatement(sql: string): ParsedStatement {
  const tokens = tokenizeSql(sql);
  const parser = new Parser(tokens, sql);
  return parser.parseStatement();
}

export function parseSql(sql: string): SelectAst {
  const stmt = parseSqlStatement(sql);
  if (stmt.kind !== 'select') {
    throw new Error(`Expected SELECT statement, got ${stmt.kind}`);
  }
  return stmt;
}
