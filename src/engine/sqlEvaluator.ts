import type { SqlValue, TableData } from '../types/problem';
import type { Expr, OrderByItem, SelectAst } from './sqlParser';

export interface EvalRow {
  record: Record<string, SqlValue>;
  groupRows?: EvalRow[];
}

export interface EvalContext {
  tables: Record<string, TableData>;
  runSubquery?: (ast: SelectAst, outerRecord?: Record<string, SqlValue>) => TableData;
}

export function formatExpr(expr: Expr): string {
  switch (expr.kind) {
    case 'literal':
      if (expr.value === null) return 'NULL';
      if (typeof expr.value === 'string') return `'${expr.value}'`;
      return String(expr.value);
    case 'column':
      return expr.table ? `${expr.table}.${expr.name}` : expr.name;
    case 'unary':
      return expr.op === 'NOT' ? `NOT ${formatExpr(expr.expr)}` : `-${formatExpr(expr.expr)}`;
    case 'binary':
      return `${formatExpr(expr.left)} ${expr.op} ${formatExpr(expr.right)}`;
    case 'isNull':
      return `${formatExpr(expr.expr)} IS ${expr.negated ? 'NOT ' : ''}NULL`;
    case 'between':
      return `${formatExpr(expr.expr)} ${expr.negated ? 'NOT ' : ''}BETWEEN ${formatExpr(expr.low)} AND ${formatExpr(expr.high)}`;
    case 'in':
      if (expr.values) {
        return `${formatExpr(expr.expr)} ${expr.negated ? 'NOT ' : ''}IN (${expr.values.map(formatExpr).join(', ')})`;
      }
      return `${formatExpr(expr.expr)} ${expr.negated ? 'NOT ' : ''}IN (SELECT ...)`;
    case 'exists':
      return `${expr.negated ? 'NOT ' : ''}EXISTS (SELECT ...)`;
    case 'subquery':
      return '(SELECT ...)';
    case 'cast':
      return `CAST(${formatExpr(expr.expr)} AS ${expr.targetType})`;
    case 'call':
      return `${expr.name}(${expr.distinct ? 'DISTINCT ' : ''}${expr.args.map(formatExpr).join(', ')})`;
    case 'window': {
      const argsStr = expr.args.map(formatExpr).join(', ');
      const partStr = expr.partitionBy.length
        ? `PARTITION BY ${expr.partitionBy.map(formatExpr).join(', ')} `
        : '';
      const ordStr = expr.orderBy.length
        ? `ORDER BY ${expr.orderBy.map((o) => `${formatExpr(o.expr)} ${o.direction}`).join(', ')}`
        : '';
      return `${expr.func}(${argsStr}) OVER (${partStr}${ordStr})`;
    }
    case 'case': {
      const branches = expr.whens
        .map((w) => `WHEN ${formatExpr(w.cond)} THEN ${formatExpr(w.then)}`)
        .join(' ');
      const elsePart = expr.elseExpr ? ` ELSE ${formatExpr(expr.elseExpr)}` : '';
      return `CASE ${branches}${elsePart} END`;
    }
  }
}

export function resolveColumn(
  record: Record<string, SqlValue>,
  table: string | undefined,
  name: string
): SqlValue {
  if (table) {
    const key = `${table}.${name}`;
    if (key in record) return record[key];
    const lowerKey = key.toLowerCase();
    for (const k of Object.keys(record)) {
      if (k.toLowerCase() === lowerKey) return record[k];
    }
    return null;
  }
  if (name in record) return record[name];
  const lowerName = name.toLowerCase();
  for (const k of Object.keys(record)) {
    if (k.toLowerCase() === lowerName) return record[k];
  }
  for (const k of Object.keys(record)) {
    const dot = k.indexOf('.');
    if (dot !== -1 && k.slice(dot + 1).toLowerCase() === lowerName) {
      return record[k];
    }
  }
  return null;
}

function sqlLikeMatch(text: string, pattern: string): boolean {
  let regexStr = '^';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '%') regexStr += '.*';
    else if (c === '_') regexStr += '.';
    else regexStr += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  regexStr += '$';
  return new RegExp(regexStr, 'i').test(text);
}

export function compareSqlValues(a: SqlValue, b: SqlValue): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === 'number' && typeof b === 'number') {
    const diff = a - b;
    return Math.abs(diff) < 1e-9 ? 0 : diff;
  }
  const sa = String(a);
  const sb = String(b);
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
}

export function exprHasAggregate(expr: Expr): boolean {
  switch (expr.kind) {
    case 'call':
      if (['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'].includes(expr.name)) return true;
      return expr.args.some(exprHasAggregate);
    case 'unary':
      return exprHasAggregate(expr.expr);
    case 'binary':
      return exprHasAggregate(expr.left) || exprHasAggregate(expr.right);
    case 'isNull':
      return exprHasAggregate(expr.expr);
    case 'between':
      return (
        exprHasAggregate(expr.expr) || exprHasAggregate(expr.low) || exprHasAggregate(expr.high)
      );
    case 'in':
      return exprHasAggregate(expr.expr) || (expr.values?.some(exprHasAggregate) ?? false);
    case 'cast':
      return exprHasAggregate(expr.expr);
    case 'case':
      return (
        expr.whens.some((w) => exprHasAggregate(w.cond) || exprHasAggregate(w.then)) ||
        (expr.elseExpr ? exprHasAggregate(expr.elseExpr) : false)
      );
    case 'window':
      return expr.args.some(exprHasAggregate);
    default:
      return false;
  }
}

export function evalAggregateCall(
  expr: Extract<Expr, { kind: 'call' }>,
  groupRows: EvalRow[],
  ctx: EvalContext
): SqlValue {
  const fn = expr.name.toUpperCase();
  if (fn === 'COUNT') {
    if (expr.args.length === 1 && expr.args[0].kind === 'column' && expr.args[0].name === '*') {
      return groupRows.length;
    }
    const vals = groupRows
      .map((r) => evalExpr(expr.args[0], r, ctx))
      .filter((v) => v !== null && v !== undefined);
    if (expr.distinct) {
      return new Set(vals.map((v) => JSON.stringify(v))).size;
    }
    return vals.length;
  }

  const arg = expr.args[0];
  let vals = groupRows
    .map((r) => evalExpr(arg, r, ctx))
    .filter((v): v is Exclude<SqlValue, null> => v !== null && v !== undefined);

  if (expr.distinct) {
    const seen = new Set<string>();
    vals = vals.filter((v) => {
      const key = JSON.stringify(v);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  if (vals.length === 0) return null;

  if (fn === 'SUM') {
    return vals.reduce<number>((acc, v) => acc + Number(v), 0);
  }
  if (fn === 'AVG') {
    const sum = vals.reduce<number>((acc, v) => acc + Number(v), 0);
    return sum / vals.length;
  }
  if (fn === 'MIN') {
    return vals.reduce((min, v) => (compareSqlValues(v, min) < 0 ? v : min), vals[0]);
  }
  if (fn === 'MAX') {
    return vals.reduce((max, v) => (compareSqlValues(v, max) > 0 ? v : max), vals[0]);
  }
  return null;
}

export function evalExpr(expr: Expr, row: EvalRow, ctx: EvalContext): SqlValue {
  switch (expr.kind) {
    case 'literal':
      return expr.value;

    case 'column':
      return resolveColumn(row.record, expr.table, expr.name);

    case 'unary': {
      const val = evalExpr(expr.expr, row, ctx);
      if (expr.op === '-') {
        return val === null ? null : -Number(val);
      }
      if (val === null) return null;
      return !val;
    }

    case 'isNull': {
      const val = evalExpr(expr.expr, row, ctx);
      const isN = val === null || val === undefined;
      return expr.negated ? !isN : isN;
    }

    case 'between': {
      const v = evalExpr(expr.expr, row, ctx);
      const lo = evalExpr(expr.low, row, ctx);
      const hi = evalExpr(expr.high, row, ctx);
      if (v === null || lo === null || hi === null) return null;
      const inRange = compareSqlValues(v, lo) >= 0 && compareSqlValues(v, hi) <= 0;
      return expr.negated ? !inRange : inRange;
    }

    case 'in': {
      const v = evalExpr(expr.expr, row, ctx);
      if (v === null) return null;
      let list: SqlValue[] = [];
      if (expr.values) {
        list = expr.values.map((e) => evalExpr(e, row, ctx));
      } else if (expr.subquery && ctx.runSubquery) {
        const res = ctx.runSubquery(expr.subquery, row.record);
        list = res.rows.map((r) => r[0] ?? null);
      }
      // SQL NOT IN with NULL in list evaluates to UNKNOWN (false in WHERE)
      if (expr.negated && list.some((item) => item === null || item === undefined)) {
        return null;
      }
      const matched = list.some((item) => item !== null && compareSqlValues(v, item) === 0);
      return expr.negated ? !matched : matched;
    }

    case 'exists': {
      if (!ctx.runSubquery) return false;
      const res = ctx.runSubquery(expr.subquery, row.record);
      const hasAny = res.rows.length > 0;
      return expr.negated ? !hasAny : hasAny;
    }

    case 'subquery': {
      if (!ctx.runSubquery) return null;
      const res = ctx.runSubquery(expr.subquery, row.record);
      return res.rows[0]?.[0] ?? null;
    }

    case 'cast': {
      const val = evalExpr(expr.expr, row, ctx);
      if (val === null) return null;
      const t = expr.targetType.toUpperCase();
      if (t.includes('INT') || t.includes('DEC') || t.includes('NUM') || t.includes('FLOAT')) {
        return Number(val);
      }
      return String(val);
    }

    case 'binary': {
      if (expr.op === 'AND') {
        const l = evalExpr(expr.left, row, ctx);
        if (l === false) return false;
        const r = evalExpr(expr.right, row, ctx);
        if (r === false) return false;
        if (l === null || r === null) return null;
        return Boolean(l) && Boolean(r);
      }
      if (expr.op === 'OR') {
        const l = evalExpr(expr.left, row, ctx);
        if (l === true) return true;
        const r = evalExpr(expr.right, row, ctx);
        if (r === true) return true;
        if (l === null || r === null) return null;
        return Boolean(l) || Boolean(r);
      }

      const left = evalExpr(expr.left, row, ctx);
      const right = evalExpr(expr.right, row, ctx);
      if (left === null || right === null) return null;

      switch (expr.op) {
        case '=':
          return left === right || compareSqlValues(left, right) === 0;
        case '<>':
        case '!=':
          return left !== right && compareSqlValues(left, right) !== 0;
        case '<':
          return compareSqlValues(left, right) < 0;
        case '>':
          return compareSqlValues(left, right) > 0;
        case '<=':
          return compareSqlValues(left, right) <= 0;
        case '>=':
          return compareSqlValues(left, right) >= 0;
        case 'LIKE':
          return sqlLikeMatch(String(left), String(right));
        case '||':
          return String(left) + String(right);
        case '+':
          return Number(left) + Number(right);
        case '-':
          return Number(left) - Number(right);
        case '*':
          return Number(left) * Number(right);
        case '/':
          return Number(right) === 0 ? null : Number(left) / Number(right);
      }
      break;
    }

    case 'call': {
      const fn = expr.name.toUpperCase();
      if (['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'].includes(fn)) {
        const key = formatExpr(expr);
        if (key in row.record) return row.record[key];
        const rows = row.groupRows ?? [row];
        return evalAggregateCall(expr, rows, ctx);
      }
      if (fn === 'ROUND') {
        const v = evalExpr(expr.args[0], row, ctx);
        if (v === null) return null;
        const digits = expr.args[1] ? Number(evalExpr(expr.args[1], row, ctx)) : 0;
        const factor = Math.pow(10, digits);
        return Math.round((Number(v) + Number.EPSILON) * factor) / factor;
      }
      if (fn === 'COALESCE') {
        for (const a of expr.args) {
          const v = evalExpr(a, row, ctx);
          if (v !== null && v !== undefined) return v;
        }
        return null;
      }
      if (fn === 'UPPER') {
        const v = evalExpr(expr.args[0], row, ctx);
        return v === null ? null : String(v).toUpperCase();
      }
      if (fn === 'LOWER') {
        const v = evalExpr(expr.args[0], row, ctx);
        return v === null ? null : String(v).toLowerCase();
      }
      if (fn === 'TRIM') {
        const v = evalExpr(expr.args[0], row, ctx);
        return v === null ? null : String(v).trim();
      }
      if (fn === 'SUBSTR' || fn === 'SUBSTRING') {
        const v = evalExpr(expr.args[0], row, ctx);
        if (v === null) return null;
        const start1 = Number(evalExpr(expr.args[1], row, ctx));
        const str = String(v);
        const idx0 = Math.max(0, start1 - 1);
        if (expr.args[2]) {
          const len = Number(evalExpr(expr.args[2], row, ctx));
          return str.slice(idx0, idx0 + len);
        }
        return str.slice(idx0);
      }
      if (fn === 'INSTR') {
        const v = evalExpr(expr.args[0], row, ctx);
        const sub = evalExpr(expr.args[1], row, ctx);
        if (v === null || sub === null) return null;
        const found = String(v).indexOf(String(sub));
        return found === -1 ? 0 : found + 1;
      }
      if (fn === 'REPLACE') {
        const v = evalExpr(expr.args[0], row, ctx);
        const from = evalExpr(expr.args[1], row, ctx);
        const to = evalExpr(expr.args[2], row, ctx);
        if (v === null || from === null || to === null) return null;
        return String(v).split(String(from)).join(String(to));
      }
      if (fn === 'LENGTH') {
        const v = evalExpr(expr.args[0], row, ctx);
        return v === null ? null : String(v).length;
      }
      return null;
    }

    case 'window': {
      const key = `__win_${formatExpr(expr)}`;
      if (key in row.record) return row.record[key];
      return null;
    }

    case 'case': {
      for (const w of expr.whens) {
        if (evalExpr(w.cond, row, ctx) === true) {
          return evalExpr(w.then, row, ctx);
        }
      }
      return expr.elseExpr ? evalExpr(expr.elseExpr, row, ctx) : null;
    }
  }
}

export function sortEvalRows<T extends EvalRow>(
  rows: T[],
  orderBy: OrderByItem[],
  ctx: EvalContext
): T[] {
  if (orderBy.length === 0) return [...rows];
  return [...rows].sort((a, b) => {
    for (const item of orderBy) {
      const va = evalExpr(item.expr, a, ctx);
      const vb = evalExpr(item.expr, b, ctx);
      const cmp = compareSqlValues(va, vb);
      if (cmp !== 0) {
        return item.direction === 'DESC' ? -cmp : cmp;
      }
    }
    return 0;
  });
}
