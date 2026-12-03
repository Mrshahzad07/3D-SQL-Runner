import type { ProblemDefinition, ProblemStep, SqlClause } from '../types/problem';
import { exprHasAggregate, formatExpr } from './sqlEvaluator';
import { parseSqlStatement, type SelectAst } from './sqlParser';

function findClauseLines(queryLines: string[], keywords: string[]): number[] {
  const matched: number[] = [];
  const upperLines = queryLines.map((l) => l.trim().toUpperCase());

  for (let i = 0; i < upperLines.length; i++) {
    const line = upperLines[i];
    if (keywords.some((kw) => line.startsWith(kw))) {
      matched.push(i);
      // Include indented continuation lines until next major SQL clause
      for (let j = i + 1; j < upperLines.length; j++) {
        const next = upperLines[j];
        if (
          /^(SELECT|FROM|INNER\s+JOIN|LEFT\s+JOIN|RIGHT\s+JOIN|CROSS\s+JOIN|JOIN|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT|OFFSET|WITH)\b/.test(
            next
          ) ||
          next === ');' ||
          next === ')'
        ) {
          break;
        }
        if (next.length > 0 && !next.startsWith('--')) {
          matched.push(j);
        }
      }
      break;
    }
  }
  return matched;
}

function makeLineRange(lines: number[]): { line: number; lines?: number[] } {
  if (lines.length === 0) return { line: -1 };
  if (lines.length === 1) return { line: lines[0] };
  return { line: lines[0], lines };
}

function findJoinLines(queryLines: string[], joinIdx: number): number[] {
  const upperLines = queryLines.map((l) => l.trim().toUpperCase());
  let seen = 0;
  for (let i = 0; i < upperLines.length; i++) {
    if (/^(INNER\s+|LEFT\s+|RIGHT\s+|CROSS\s+)?JOIN\b/.test(upperLines[i])) {
      if (seen === joinIdx) {
        const res = [i];
        for (let j = i + 1; j < upperLines.length; j++) {
          const next = upperLines[j];
          if (
            /^(INNER\s+|LEFT\s+|RIGHT\s+|CROSS\s+)?JOIN\b|^(WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT|OFFSET)\b/.test(
              next
            )
          ) {
            break;
          }
          if (next.length > 0) res.push(j);
        }
        return res;
      }
      seen++;
    }
  }
  return [];
}

function buildSelectSteps(ast: SelectAst, queryLines: string[]): ProblemStep[] {
  const steps: ProblemStep[] = [];
  const fromName = ast.from.table ?? ast.from.alias ?? 'derived_table';
  const fromLines = findClauseLines(queryLines, ['FROM ']);
  const whereLines = findClauseLines(queryLines, ['WHERE ']);
  const groupLines = findClauseLines(queryLines, ['GROUP BY']);
  const havingLines = findClauseLines(queryLines, ['HAVING ']);
  const selectLines = findClauseLines(queryLines, ['SELECT ']);
  const orderLines = findClauseLines(queryLines, ['ORDER BY']);
  const limitLines = findClauseLines(queryLines, ['LIMIT ', 'OFFSET ']);

  steps.push({
    line: -1,
    clause: null,
    action: 'intro',
    args: {},
    operator: 'Query planner ready',
    memory: 'disk',
    explain: `Prepares execution plan for ${fromName} in SQL execution order.`,
  });

  steps.push({
    ...makeLineRange(fromLines),
    clause: 'FROM',
    action: 'loadTable',
    args: { table: fromName },
    operator: `Scan ${fromName}${ast.from.alias ? ` AS ${ast.from.alias}` : ''}`,
    memory: 'disk',
    explain: `Loads rows from ${fromName} on disk pages into the buffer pool.`,
  });

  ast.joins.forEach((j, idx) => {
    const jLines = findJoinLines(queryLines, idx);
    const jRange = makeLineRange(jLines);
    const targetLabel = j.table ?? j.alias ?? `subquery_${idx + 1}`;
    steps.push({
      ...jRange,
      clause: 'JOIN',
      action: 'loadSecondTable',
      args: { table: j.table, alias: j.alias, joinIndex: idx },
      operator: `Load ${targetLabel} (${j.type} JOIN)`,
      memory: 'buf',
      explain: `Brings ${targetLabel} into memory alongside the active row set for ${j.type} JOIN.`,
    });
    steps.push({
      ...jRange,
      clause: 'JOIN',
      action: 'joinMatch',
      args: { joinIndex: idx },
      operator: `${j.type} JOIN${j.on ? ` ON ${formatExpr(j.on)}` : ''}`,
      memory: 'hash',
      explain:
        j.type === 'LEFT'
          ? `Matches rows from ${targetLabel}, keeping unmatched left rows with NULLs.`
          : j.type === 'RIGHT'
            ? `Matches rows from ${targetLabel}, preserving all right-table rows.`
            : j.type === 'CROSS'
              ? `Combines every active row with rows from ${targetLabel}.`
              : `Pairs matching rows between ${fromName} and ${targetLabel}.`,
    });
  });

  if (ast.where) {
    steps.push({
      ...makeLineRange(whereLines),
      clause: 'WHERE',
      action: 'filterRows',
      args: {},
      operator: `Filter (${formatExpr(ast.where)})`,
      memory: 'buf',
      explain: `Scans each row against the WHERE predicate and drops non-matching rows.`,
    });
  }

  const hasAgg = ast.groupBy.length > 0 || ast.selectItems.some((s) => exprHasAggregate(s.expr));
  if (hasAgg) {
    const gRange = makeLineRange(groupLines.length > 0 ? groupLines : selectLines);
    if (ast.groupBy.length > 0) {
      steps.push({
        ...gRange,
        clause: 'GROUP BY',
        action: 'bucketRows',
        args: {},
        operator: `Hash partition (${ast.groupBy.map(formatExpr).join(', ')})`,
        memory: 'hash',
        explain: `Routes each surviving row into a hash bucket based on GROUP BY keys.`,
      });
    }
    steps.push({
      ...gRange,
      clause: (ast.groupBy.length > 0 ? 'GROUP BY' : 'SELECT') as SqlClause,
      action: 'aggregate',
      args: {},
      operator: 'Compute aggregate functions',
      memory: 'hash',
      explain:
        ast.groupBy.length > 0
          ? 'Collapses each bucket into a single summary row with computed aggregates.'
          : 'Collapses all surviving rows into one summary aggregate row.',
    });
  }

  if (ast.having) {
    steps.push({
      ...makeLineRange(havingLines),
      clause: 'HAVING',
      action: 'filterGroups',
      args: {},
      operator: `Filter groups (${formatExpr(ast.having)})`,
      memory: 'buf',
      explain: 'Filters grouped summary rows using the HAVING aggregate condition.',
    });
  }

  steps.push({
    ...makeLineRange(selectLines),
    clause: 'SELECT',
    action: 'project',
    args: {},
    operator: 'Project selected columns & expressions',
    memory: 'buf',
    explain: 'Evaluates SELECT expressions, aliases, and window functions, keeping chosen columns.',
  });

  if (ast.distinct) {
    steps.push({
      ...makeLineRange(selectLines),
      clause: 'DISTINCT',
      action: 'distinct',
      args: {},
      operator: 'Hash distinct deduplication',
      memory: 'hash',
      explain: 'Merges duplicate output rows so each unique combination appears once.',
    });
  }

  if (ast.orderBy.length > 0) {
    steps.push({
      ...makeLineRange(orderLines),
      clause: 'ORDER BY',
      action: 'sort',
      args: {},
      operator: `Sort (${ast.orderBy.map((o) => `${formatExpr(o.expr)} ${o.direction}`).join(', ')})`,
      memory: 'sort',
      explain: 'Reorders surviving rows in the sort buffer according to ORDER BY keys.',
    });
  }

  if (ast.limit !== undefined || ast.offset !== undefined) {
    steps.push({
      ...makeLineRange(limitLines),
      clause: 'LIMIT',
      action: 'limitOffset',
      args: {},
      operator:
        `Slice (${ast.limit !== undefined ? `LIMIT ${ast.limit}` : ''}${ast.offset !== undefined ? ` OFFSET ${ast.offset}` : ''})`.trim(),
      memory: 'tmp',
      explain: 'Keeps only the rows falling inside the LIMIT/OFFSET window.',
    });
  }

  steps.push({
    line: -1,
    clause: null,
    action: 'returnResult',
    args: {},
    operator: 'Emit result set',
    memory: 'tmp',
    explain: 'Streams the final verified result rows to the output dock.',
  });

  return steps;
}

export function buildStepsForProblem(problem: ProblemDefinition): ProblemStep[] {
  if (problem.steps && problem.steps.length > 0) return problem.steps;

  const sql = problem.queryLines.join('\n');
  const stmt = parseSqlStatement(sql);

  if (stmt.kind === 'select') {
    return buildSelectSteps(stmt, problem.queryLines);
  }

  if (stmt.kind === 'createTable') {
    const schemaCols = stmt.schemaColumns;
    const colCount = schemaCols.length || problem.expected.columns.length;
    const steps: ProblemStep[] = [
      {
        line: 0,
        clause: null,
        action: 'intro',
        args: { table: stmt.tableName, attrCount: 0 },
        operator: `CREATE TABLE ${stmt.tableName}`,
        memory: 'disk',
        explain: `Initializes empty table frame for ${stmt.tableName} (0 columns, 0 rows) before adding attributes one by one.`,
      },
    ];

    if (schemaCols.length > 0) {
      schemaCols.forEach((col, cIdx) => {
        const nameRegex = new RegExp(
          `\\b${col.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
          'i'
        );
        const matchedLine = problem.queryLines.findIndex((l, idx) => idx > 0 && nameRegex.test(l));
        steps.push({
          line: matchedLine >= 0 ? matchedLine : Math.min(cIdx + 1, problem.queryLines.length - 1),
          clause: cIdx === 0 ? 'CREATE' : 'COLUMNS',
          action: cIdx === 0 ? 'loadTable' : 'project',
          args: { table: stmt.tableName, attrCount: cIdx + 1, activeCol: col.name },
          operator: `Add column #${cIdx + 1}: ${col.name} (${col.typeTag})`,
          memory: cIdx === 0 ? 'disk' : 'buf',
          explain: `Creates attribute "${col.name}" with type ${col.typeTag}${
            col.constraint ? ` and rule(s): ${col.constraint}` : ''
          } in table ${stmt.tableName}.`,
        });
      });
    } else {
      steps.push({
        line: 0,
        clause: 'CREATE',
        action: 'loadTable',
        args: { table: stmt.tableName, attrCount: colCount },
        operator: `CREATE TABLE ${stmt.tableName}`,
        memory: 'disk',
        explain: `Creates table ${stmt.tableName} with ${colCount} columns and 0 rows.`,
      });
    }

    const constraintLines = problem.queryLines
      .map((l, idx) => ({ line: l.trim().toUpperCase(), idx }))
      .filter(({ line }) => /^(PRIMARY\s+KEY|FOREIGN\s+KEY|CONSTRAINT|UNIQUE|CHECK)\b/.test(line))
      .map(({ idx }) => idx);

    if (constraintLines.length > 0) {
      steps.push({
        ...makeLineRange(constraintLines),
        clause: 'CONSTRAINTS',
        action: 'project',
        args: { table: stmt.tableName, attrCount: colCount, lockConstraints: true },
        operator: `Apply PK / FK constraints`,
        memory: 'buf',
        explain: `Attaches table-level key & referential integrity constraints to ${stmt.tableName} (0 rows until INSERT).`,
      });
    }

    steps.push({
      line: -1,
      clause: null,
      action: 'returnResult',
      args: { attrCount: colCount },
      operator: `Empty Table Created (0 rows)`,
      memory: 'tmp',
      explain: `Table ${stmt.tableName} is ready with ${colCount} attributes and 0 rows.`,
    });

    return steps;
  }

  if (stmt.kind === 'truncateTable') {
    return [
      {
        line: -1,
        clause: null,
        action: 'intro',
        args: { table: stmt.tableName },
        operator: `DDL Truncate (${stmt.tableName})`,
        memory: 'disk',
        explain: `Prepares fast page deallocation on ${stmt.tableName} while preserving its columns and schema.`,
      },
      {
        line: 0,
        clause: 'FROM',
        action: 'loadTable',
        args: { table: stmt.tableName },
        operator: `Scan ${stmt.tableName} pages`,
        memory: 'disk',
        explain: `Displays all existing rows currently stored in ${stmt.tableName}.`,
      },
      {
        line: 0,
        lines: problem.queryLines.map((_, idx) => idx),
        clause: 'TRUNCATE',
        action: 'filterRows',
        args: { table: stmt.tableName },
        operator: `TRUNCATE TABLE ${stmt.tableName}`,
        memory: 'buf',
        explain: `Deallocates all data rows from ${stmt.tableName} in a single DDL operation while keeping columns intact.`,
      },
      {
        line: -1,
        clause: null,
        action: 'returnResult',
        args: {},
        operator: `0 rows remaining (Schema Intact)`,
        memory: 'tmp',
        explain: `Table ${stmt.tableName} is now empty (0 rows) with its table schema preserved.`,
      },
    ];
  }

  if (stmt.kind === 'insert') {
    const valLines = findClauseLines(problem.queryLines, ['VALUES']);
    return [
      {
        line: -1,
        clause: null,
        action: 'intro',
        args: {},
        operator: `DML Insert (${stmt.tableName})`,
        memory: 'disk',
        explain: `Prepares to insert ${stmt.values.length} new row(s) into ${stmt.tableName}.`,
      },
      {
        line: 0,
        clause: 'FROM',
        action: 'loadTable',
        args: { table: stmt.tableName },
        operator: `Load ${stmt.tableName}`,
        memory: 'disk',
        explain: `Loads existing ${stmt.tableName} rows from disk pages into the buffer pool.`,
      },
      {
        ...makeLineRange(
          valLines.length > 0 ? valLines : [Math.min(1, problem.queryLines.length - 1)]
        ),
        clause: 'VALUES',
        action: 'project',
        args: {},
        operator: `INSERT ${stmt.values.length} Row(s)`,
        memory: 'buf',
        explain: `Appends the new row(s) matching column order directly onto the 3D ${stmt.tableName} table.`,
      },
      {
        line: -1,
        clause: null,
        action: 'returnResult',
        args: {},
        operator: 'Insert Committed (Full Table)',
        memory: 'tmp',
        explain: `Displays the complete ${stmt.tableName} table including the ${stmt.values.length} newly inserted row(s).`,
      },
    ];
  }

  if (stmt.kind === 'update') {
    const setLines = findClauseLines(problem.queryLines, ['SET ']);
    const whereLines = findClauseLines(problem.queryLines, ['WHERE ']);
    return [
      {
        line: -1,
        clause: null,
        action: 'intro',
        args: {},
        operator: `DML Update (${stmt.tableName})`,
        memory: 'disk',
        explain: `Prepares targeted row update on ${stmt.tableName}.`,
      },
      {
        line: 0,
        clause: 'UPDATE',
        action: 'loadTable',
        args: { table: stmt.tableName },
        operator: `Seq scan on ${stmt.tableName}`,
        memory: 'disk',
        explain: `Loads ${stmt.tableName} rows from disk into the buffer pool.`,
      },
      {
        ...makeLineRange(whereLines),
        clause: 'WHERE',
        action: 'filterRows',
        args: {},
        operator: `Isolate target row(s)`,
        memory: 'buf',
        explain: `Filters to only the row(s) matching the WHERE condition before mutating cells.`,
      },
      {
        ...makeLineRange(
          setLines.length > 0 ? setLines : [Math.min(1, problem.queryLines.length - 1)]
        ),
        clause: 'SET',
        action: 'project',
        args: {},
        operator: `Apply SET cell update`,
        memory: 'buf',
        explain: `Mutates the targeted column cell(s) in-place on the matched row(s).`,
      },
      {
        line: -1,
        clause: null,
        action: 'returnResult',
        args: {},
        operator: 'Update Committed',
        memory: 'tmp',
        explain: 'Displays the updated row state.',
      },
    ];
  }

  // DELETE
  const lastDel = stmt.statements[stmt.statements.length - 1];
  const delLine = Math.max(
    0,
    problem.queryLines.findIndex((l) => l.trim().toUpperCase().startsWith('DELETE '))
  );
  const whereLines = findClauseLines(problem.queryLines, ['WHERE ']);
  return [
    {
      line: -1,
      clause: null,
      action: 'intro',
      args: {},
      operator: `DML Delete (${lastDel.tableName})`,
      memory: 'disk',
      explain: `Prepares safe row deletion on ${lastDel.tableName}.`,
    },
    {
      line: delLine,
      clause: 'DELETE',
      action: 'loadTable',
      args: { table: lastDel.tableName },
      operator: `Seq scan on ${lastDel.tableName}`,
      memory: 'disk',
      explain: `Loads ${lastDel.tableName} rows from disk into memory.`,
    },
    {
      ...makeLineRange(whereLines),
      clause: 'WHERE',
      action: 'filterRows',
      args: {},
      operator: `Mark matching rows for delete`,
      memory: 'buf',
      explain: `Identifies rows matching DELETE WHERE and ejects them from the table while preserving survivors.`,
    },
    {
      line: delLine,
      clause: 'DELETE',
      action: 'project',
      args: {},
      operator: `Compact surviving rows`,
      memory: 'buf',
      explain: `Removes deleted rows cleanly and compacts the surviving ${lastDel.tableName} rows.`,
    },
    {
      line: -1,
      clause: null,
      action: 'returnResult',
      args: {},
      operator: 'Delete Complete',
      memory: 'tmp',
      explain: 'Displays the verified remaining rows after deletion.',
    },
  ];
}
